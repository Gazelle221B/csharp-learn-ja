import { access, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { startStaticServer } from './static-server.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
export const minimumRatio = 0.30;
export const widths = [375, 1280];
// This endpoint is fetched into the map dialog and has no standalone page shell.
export const fragmentRoutes = new Map([
  ['map-content/', '地図ダイアログに取り込む HTML 部品で、単独の学習ページではありません。'],
]);

/** Runs inside Chromium so CSS layout, clipping and nested figures share one definition. */
export function measureDocument() {
  const body = document.querySelector('.sl-markdown-content') ?? document.querySelector('main');
  if (!body) throw new Error('計測対象の .sl-markdown-content / main がありません。');
  const bounds = body.getBoundingClientRect();
  const bodyArea = bounds.width * bounds.height;
  // Starlight's generated 404 has an empty markdown container. Keep it below
  // the threshold instead of silently exempting it or dividing zero by zero.
  if (bodyArea === 0) return { ratio: 0, visualArea: 0, bodyArea: 0, count: 0 };
  const selector = 'img,svg,canvas,video,picture,.viz-figure,[data-knowledge-map],[data-lesson-map],[data-path-map]';
  const candidates = [...body.querySelectorAll(selector)].filter((element) => {
    const rect = element.getBoundingClientRect();
    return rect.width >= 64 && rect.height >= 48
      && element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
  });
  const outer = candidates.filter((element) => !candidates.some((other) =>
    other !== element && other.contains(element)));
  const clippedArea = (rect, clip = bounds) => {
    const width = Math.max(0, Math.min(clip.right, rect.right) - Math.max(clip.left, rect.left));
    const height = Math.max(0, Math.min(clip.bottom, rect.bottom) - Math.max(clip.top, rect.top));
    return width * height;
  };
  // A picture inside a clipping ancestor (overflow other than visible) is only
  // as large as the part that ancestor shows. Overflow clips at the padding
  // edge, so the ancestor's borders are removed from its rectangle.
  const visibleBox = (element) => {
    let clip = { left: bounds.left, right: bounds.right, top: bounds.top, bottom: bounds.bottom };
    for (let node = element.parentElement; node && node !== body; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.overflowX === 'visible' && style.overflowY === 'visible') continue;
      const rect = node.getBoundingClientRect();
      const padding = {
        left: rect.left + parseFloat(style.borderLeftWidth), right: rect.right - parseFloat(style.borderRightWidth),
        top: rect.top + parseFloat(style.borderTopWidth), bottom: rect.bottom - parseFloat(style.borderBottomWidth),
      };
      if (style.overflowX !== 'visible') clip = { ...clip, left: Math.max(clip.left, padding.left), right: Math.min(clip.right, padding.right) };
      if (style.overflowY !== 'visible') clip = { ...clip, top: Math.max(clip.top, padding.top), bottom: Math.min(clip.bottom, padding.bottom) };
    }
    return clip;
  };
  // Captions and explanatory paragraphs inside a figure are prose, not picture.
  // Short labels inside the drawing (strong, span, code, text) still count.
  // Each prose block is cut by the same visible box as the figure, so only the
  // prose that is actually shown is subtracted.
  const proseArea = (figure, clip) => {
    const box = figure.getBoundingClientRect();
    const shownBox = {
      left: Math.max(box.left, clip.left), right: Math.min(box.right, clip.right),
      top: Math.max(box.top, clip.top), bottom: Math.min(box.bottom, clip.bottom),
    };
    const prose = [...figure.querySelectorAll('figcaption, p')].filter((element) => element.checkVisibility());
    return prose.filter((element) => !prose.some((other) => other !== element && other.contains(element)))
      .reduce((sum, element) => sum + clippedArea(element.getBoundingClientRect(), shownBox), 0);
  };
  const visualArea = outer.reduce((sum, element) => {
    const clip = visibleBox(element);
    const shown = clippedArea(element.getBoundingClientRect(), clip);
    return sum + Math.max(0, shown - proseArea(element, clip));
  }, 0);
  return { ratio: visualArea / bodyArea, visualArea, bodyArea, count: outer.length };
}

/** Visit the complete document, including figures mounted by IntersectionObserver. */
export async function preparePage(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (const image of document.images) image.loading = 'eager';
    let position = 0;
    while (position < document.documentElement.scrollHeight) {
      window.scrollTo({ top: position, behavior: 'instant' });
      await new Promise((resolve) => requestAnimationFrame(resolve));
      position += Math.max(1, window.innerHeight * 0.8);
    }
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
  });
  // Slow module imports may finish after the first sweep. Revisit any visible slots.
  const pendingSlots = await page.locator('[data-viz-slot][aria-busy="true"]').elementHandles();
  for (const slot of pendingSlots) {
    if (!await slot.isVisible()) continue;
    await slot.scrollIntoViewIfNeeded();
    await page.waitForFunction((element) => element.getAttribute('aria-busy') !== 'true',
      slot, { timeout: 20_000 });
  }
  // CodeMirror replaces the fallback textarea and changes the body height.
  // Wait for that layout even when the editor's first import is slow.
  const fallbackEditors = await page.locator('learn-code:has([data-source]:visible)').elementHandles();
  for (const playground of fallbackEditors) {
    await playground.scrollIntoViewIfNeeded();
    await page.waitForFunction((element) => element.querySelector('[data-source]')?.hidden,
      playground, { timeout: 20_000 });
  }
  await page.evaluate(async () => {
    await Promise.all([...document.images].filter((image) => image.checkVisibility())
      .map((image) => image.decode()));
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const failed = [...document.querySelectorAll('[data-viz-slot]')].find((slot) =>
      slot.checkVisibility() && !slot.hasAttribute('data-loaded'));
    if (failed) throw new Error(`図の読み込みに失敗しました。${failed.textContent}`);
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
  });
}

// The code editor's module import occasionally stalls under parallel load and the
// page keeps its plain textarea (the site falls back on purpose). Reload and
// measure again instead of failing the whole run on that transient state.
export const attempts = 3;

// page.evaluate has no timeout of its own. A stuck image decode or font load once
// held a CI run for hours, so each attempt gets a hard limit and is retried.
export const attemptTimeoutMs = 120_000;

function withTimeout(promise, ms, label) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error(`Timeout ${ms}ms exceeded: ${label}`);
      error.name = 'TimeoutError';
      reject(error);
    }, ms);
  });
  promise.catch(() => {});
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/**
 * Measure one page at one width. `target` is a Page, or a slot `{ page, reopen }`
 * whose page is closed and replaced before a retry, so an attempt that timed out
 * cannot keep scrolling or evaluating on the page the next attempt uses.
 */
export async function measurePage(target, url, width, { timeoutMs = attemptTimeoutMs } = {}) {
  const slot = typeof target?.reopen === 'function' ? target : { page: target };
  for (let attempt = 1; ; attempt++) {
    const page = slot.page;
    try {
      return await withTimeout((async () => {
        await page.setViewportSize({ width, height: 900 });
        const response = await page.goto(url, { waitUntil: 'load' });
        if (!response?.ok()) throw new Error(`HTTP ${response?.status()}`);
        await preparePage(page);
        return await page.evaluate(measureDocument);
      })(), timeoutMs, `${url} ${width}px`);
    } catch (error) {
      const transient = error?.name === 'TimeoutError' || /Timeout \d+ms exceeded/.test(error?.message ?? '');
      if (transient && attempt < attempts) {
        if (slot.reopen) {
          await page.close().catch(() => {});
          slot.page = await slot.reopen();
        }
        continue;
      }
      throw new Error(`${url} (${width}px, ${attempt} 回目): ${error.message}`, { cause: error });
    }
  }
}

export async function collectPages(distRoot = path.join(root, 'dist')) {
  await access(path.join(distRoot, 'index.html')).catch(() => {
    throw new Error('dist/ がありません。先に npm run build を実行してください。');
  });
  const files = await readdir(distRoot, { recursive: true });
  return files.filter((file) => file.endsWith('.html')).map((file) =>
    file.split(path.sep).join('/').replace(/(?:^|\/)index\.html$/, (match) => match.startsWith('/') ? '/' : ''))
    .sort((a, b) => a.localeCompare(b, 'en'));
}

export async function measureSite({ distRoot = path.join(root, 'dist'), onPage = () => {} } = {}) {
  const routes = (await collectPages(distRoot)).filter((route) => !fragmentRoutes.has(route));
  const site = await startStaticServer({ root: distRoot });
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const results = [];
    let next = 0;
    await Promise.all(Array.from({ length: Math.min(4, routes.length) }, async () => {
      const reopen = async () => {
        const page = await browser.newPage({ reducedMotion: 'reduce', colorScheme: 'light' });
        await page.addInitScript(() => localStorage.setItem('starlight-theme', 'light'));
        return page;
      };
      const slot = { page: await reopen(), reopen };
      try {
        while (next < routes.length) {
          const route = routes[next++];
          const measurements = {};
          for (const width of widths) measurements[width] = await measurePage(slot, site.url + route, width);
          const ratios = Object.fromEntries(widths.map((width) => [width, measurements[width].ratio]));
          const result = { route, ratios, ratio: Math.min(...Object.values(ratios)), measurements };
          results.push(result);
          onPage(result, results.length, routes.length);
        }
      } finally {
        await slot.page.close();
      }
    }));
    return results.sort((a, b) => a.ratio - b.ratio || a.route.localeCompare(b.route, 'en'));
  } finally {
    await browser?.close();
    await site.close();
  }
}

/** Exceptions are explicit, checked for stale entries, and tied to real built routes. */
export function checkVisualRatios(results, pending, routes = results.map(({ route }) => route)) {
  const errors = [];
  if (!pending || !Array.isArray(pending.pages) || pending.pages.some((route) => typeof route !== 'string')
      || !pending.excluded || Array.isArray(pending.excluded) || typeof pending.excluded !== 'object') {
    return ['visual-ratio-pending.json は pages 配列と、理由を書く excluded オブジェクトにしてください。'];
  }
  const known = new Set(routes);
  const measured = new Map(results.map((result) => [result.route, result]));
  const deferred = new Set();
  for (const route of pending.pages) {
    if (deferred.has(route)) errors.push(`後で対応するページが重複しています: ${route}`);
    deferred.add(route);
    if (!known.has(route)) errors.push(`後で対応するページが存在しません: ${route}`);
    else if (fragmentRoutes.has(route)) errors.push(`部品は excluded に理由を書いてください: ${route}`);
    else if (measured.get(route)?.ratio >= minimumRatio) errors.push(`3 割以上になったので一覧から削除してください: ${route}`);
  }
  for (const [route, reason] of Object.entries(pending.excluded)) {
    if (!known.has(route)) errors.push(`対象外の部品が存在しません: ${route}`);
    if (!fragmentRoutes.has(route)) errors.push(`単独ページを対象外にはできません: ${route}`);
    if (typeof reason !== 'string' || !reason.trim()) errors.push(`対象外の理由を書いてください: ${route}`);
  }
  for (const route of routes) {
    if (fragmentRoutes.has(route) && !Object.hasOwn(pending.excluded, route)) errors.push(`部品の対象外理由がありません: ${route}`);
  }
  for (const route of routes) {
    if (!fragmentRoutes.has(route) && !measured.has(route)) errors.push(`計測されていないページがあります: ${route || '/'}`);
  }
  for (const { route, ratio } of results) {
    if (!Number.isFinite(ratio) || ratio < 0) errors.push(`計測値が不正です: ${route}`);
    else if (ratio < minimumRatio && !deferred.has(route)) errors.push(`絵が 3 割未満です: ${route || '/'}`);
  }
  return errors;
}

async function main() {
  const { values } = parseArgs({
    options: { 'measure-only': { type: 'boolean' }, json: { type: 'string' } },
  });
  const routes = await collectPages();
  const results = await measureSite({ onPage: (_result, count, total) => {
    if (count % 25 === 0 || count === total) console.log(`計測済み ${count}/${total}`);
  } });
  const below = results.filter(({ ratio }) => ratio < minimumRatio);
  console.log('\n3 割未満のページ（小さい割合の順）\nページ\t375px\t1280px\t採用値');
  const percent = (ratio) => `${(ratio * 100).toFixed(2)}%`;
  for (const result of below) console.log(`${result.route || '/'}\t${percent(result.ratios[375])}\t${percent(result.ratios[1280])}\t${percent(result.ratio)}`);
  if (values.json) await writeFile(values.json, JSON.stringify(results, null, 2) + '\n');
  let errors = [];
  if (!values['measure-only']) {
    const pending = JSON.parse(await readFile(path.join(root, 'tools/visual-ratio-pending.json'), 'utf8'));
    errors = checkVisualRatios(results, pending, routes);
    if (errors.length) console.error(errors.join('\n'));
  }
  console.log(`\n絵の面積 ${results.length} ページ / 3 割以上 ${results.length - below.length} / 3 割未満 ${below.length} / エラー ${errors.length}`);
  if (errors.length) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(`絵の面積の検証に失敗しました。${error.stack ?? error.message}`);
    process.exitCode = 1;
  });
}
