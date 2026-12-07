import assert from 'node:assert/strict';
import { access, mkdir, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { getKnowledgeMap } from '../src/data/knowledge-map.mjs';
import { startStaticServer } from './static-server.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const screenshots = process.env.PROGRESS_SCREENSHOTS_DIR;
const firstLesson = 'get-started/01-what-is-csharp';
const secondLesson = 'get-started/02-setup';
const currentLesson = 'get-started/05-strings';
const checkpointLesson = 'get-started/07-type-conversion';
const firstUnity = 'unity/basics/01-game-objects-and-scripts';
const firstProblem = 'course/week0/umbrella-tag';
const secondProblem = 'course/week0/notice-marks';
const seed = {
  modules: { [firstLesson]: true, 'get-started/04-variables-and-types': true,
    'course/week0': true, [firstUnity]: true },
  exercises: { legacyExercise: true },
  quizzes: { legacyQuiz: 2 },
  problems: { 'course-w0-umbrella-tag': true },
};
let passed = 0;
let imageCount = 0;

async function check(name, run) {
  await run();
  passed++;
  console.log(`成功 ${name}`);
}

async function screenshot(page, name, locator) {
  if (!screenshots) return;
  const options = { path: path.join(screenshots, `${name}.png`), animations: 'disabled' };
  if (locator) await locator.screenshot({ ...options,
    style: 'header.header, mobile-starlight-toc, .sl-menu-button { visibility: hidden !important; }' });
  else await page.screenshot({ ...options, fullPage: false });
  imageCount++;
}

async function noOverflow(page, description, selector = 'html') {
  const dimensions = await page.locator(selector).evaluate((element) => ({
    scroll: element.scrollWidth, client: element.clientWidth,
  }));
  assert.ok(dimensions.scroll <= dimensions.client + 1,
    `${description}: horizontal overflow ${dimensions.scroll} > ${dimensions.client}`);
}

async function countsFromContent(directory = path.join(root, 'src/content/docs')) {
  const counts = { path: 0, course: 0, unity: 0 };
  async function visit(folder) {
    for (const entry of await readdir(folder, { withFileTypes: true })) {
      const file = path.join(folder, entry.name);
      if (entry.isDirectory()) await visit(file);
      else if (entry.name.endsWith('.mdx')) {
        const text = await readFile(file, 'utf8');
        const frontmatter = text.split(/^---\s*$/m)[1] ?? '';
        if (!/^(module|problem):/m.test(frontmatter) || /^draft:\s*true/m.test(frontmatter)) continue;
        const id = path.relative(directory, file).replaceAll(path.sep, '/');
        counts[id.startsWith('course/') ? 'course' : id.startsWith('unity/') ? 'unity' : 'path']++;
      }
    }
  }
  await visit(directory);
  return counts;
}

async function runViewport(browser, site, counts, width, theme, state) {
  const prefix = `${state}-${width}-${theme}`;
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  const goto = async (id = '') => {
    const response = await page.goto(site.url + (id ? `${id}/` : ''), { waitUntil: 'networkidle' });
    assert.equal(response?.status(), 200);
    assert.ok((await page.locator('h1').innerText()).trim());
    assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
    assert.equal(await page.locator('astro-error-overlay, vite-error-overlay').count(), 0);
    await noOverflow(page, `${prefix}/${id}`);
  };
  try {
    await goto();
    await page.evaluate(({ theme, progress }) => {
      localStorage.clear();
      localStorage.setItem('starlight-theme', theme);
      if (progress) localStorage.setItem('cslearn:v1', JSON.stringify(progress));
    }, { theme, progress: state === 'seeded' ? seed : null });
    await goto();
    await check(`${prefix} home shows three column totals`, async () => {
      const overview = page.locator('[data-progress-overview]').first();
      await overview.waitFor({ state: 'visible' });
      const bars = overview.locator('progress');
      assert.equal(await bars.count(), 3);
      assert.deepEqual(await bars.evaluateAll((elements) => elements.map((bar) => bar.max)),
        [counts.path, counts.course, counts.unity]);
      assert.deepEqual(await bars.evaluateAll((elements) => elements.map((bar) => bar.value)),
        state === 'seeded' ? [2, 2, 1] : [0, 0, 0]);
      assert.match(await overview.innerText(), /あなたの進み具合/);
      await overview.scrollIntoViewIfNeeded();
      await screenshot(page, `${prefix}-home`);
    });
    await check(`${prefix} resume uses the first incomplete lesson when there is no last page`, async () => {
      assert.match(await page.locator('[data-resume]').innerText(), state === 'seeded' ? /続きから/ : /はじめての C# から始める/);
      const expected = state === 'seeded' ? secondLesson : firstLesson;
      assert.ok((await page.locator('[data-resume]').getAttribute('href')).endsWith(`${expected}/`));
    });

    await goto(currentLesson);
    await check(`${prefix} page progress appears above the 30-second summary`, async () => {
      const progress = page.locator('[data-page-progress]');
      await progress.waitFor({ state: 'visible' });
      assert.match(await progress.innerText(), /はじめての C#\s*5\s*\/\s*7\s*ページ目/);
      assert.match(await progress.innerText(), /全体\s*\d+%/);
      assert.ok(await progress.evaluate((element) => {
        const summary = document.querySelector('.tldr');
        return !!summary && !!(element.compareDocumentPosition(summary) & Node.DOCUMENT_POSITION_FOLLOWING);
      }));
      assert.equal(await page.locator('dialog[data-map-dialog] [data-knowledge-map]').count(), 0);
      await screenshot(page, `${prefix}-page`);
    });
    await check(`${prefix} sidebar marks completed pages accessibly`, async () => {
      if (width < 800) await page.locator('button[popovertarget="starlight__sidebar"]').click();
      const link = page.locator(`#starlight__sidebar a[href$="/${firstLesson}/"]`).first();
      const marker = link.locator('[data-sidebar-complete]');
      if (state === 'seeded') {
        assert.match(await marker.innerText(), /✓/);
        assert.match(await marker.getAttribute('aria-label') ?? await marker.innerText(), /完了/);
      } else {
        assert.equal(await marker.filter({ visible: true }).count(), 0);
      }
      await link.scrollIntoViewIfNeeded();
      await screenshot(page, `${prefix}-sidebar`);
      if (width < 800) await page.locator('button[popovertarget="starlight__sidebar"]').click();
    });
    await check(`${prefix} map opens lazily and exposes current and saved states`, async () => {
      const button = page.locator('[data-map-open]').first();
      await button.click();
      const dialog = page.locator('dialog[data-map-dialog]');
      await dialog.waitFor({ state: 'visible' });
      await dialog.locator('[data-knowledge-map]').waitFor();
      assert.match(await dialog.innerText(), /📍\s*いまここ/);
      assert.match(await dialog.innerText(), /まだ/);
      assert.match(await dialog.innerText(), /この先の世界/);
      if (state === 'seeded') {
        assert.match(await dialog.innerText(), /✓\s*終わった/);
        assert.match(await dialog.innerText(), /◐\s*途中/);
      }
      await noOverflow(page, `${prefix} dialog`, 'dialog[data-map-dialog]');
      await noOverflow(page, `${prefix} dialog body`, '.map-dialog-body');
      if (width >= 840) {
        const regions = await dialog.locator('[data-map-region]').evaluateAll((elements) =>
          elements.slice(0, 2).map((element) => ({ x: element.getBoundingClientRect().x, y: element.getBoundingClientRect().y })));
        assert.ok(regions.length === 2 && regions[1].x > regions[0].x && Math.abs(regions[1].y - regions[0].y) <= 1,
          'Wide dialog should arrange regions in columns');
      }
      const targets = await dialog.locator('[data-knowledge-map] a').evaluateAll((elements) =>
        elements.filter((element) => element.getClientRects().length).map((element) => {
          const box = element.getBoundingClientRect();
          return { text: element.textContent, width: box.width, height: box.height };
        }));
      assert.ok(targets.length > 0);
      for (const target of targets) assert.ok(target.width >= 48 && target.height >= 48,
        `Small map target ${target.text}: ${target.width} x ${target.height}`);
      await screenshot(page, `${prefix}-dialog`);
    });
    await check(`${prefix} Escape closes the map and restores focus`, async () => {
      await page.keyboard.press('Escape');
      await page.locator('dialog[data-map-dialog]').waitFor({ state: 'hidden' });
      assert.equal(await page.locator('[data-map-open]').first().evaluate((element) => element === document.activeElement), true);
    });

    await goto(checkpointLesson);
    await check(`${prefix} checkpoint follows the summary and precedes references`, async () => {
      const checkpoint = page.locator('[data-checkpoint]');
      await checkpoint.waitFor();
      assert.match(await checkpoint.innerText(), /🧠\s*ここまでの整理/);
      assert.equal(await checkpoint.locator('[data-knowledge-map]').count(), 1);
      assert.ok(await checkpoint.evaluate((element) => {
        const summary = document.querySelector('.learn-summary');
        const references = [...document.querySelectorAll('h2')].find((heading) => heading.textContent?.includes('公式ドキュメント'));
        return !!summary && !!(summary.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING)
          && (!references || !!(element.compareDocumentPosition(references) & Node.DOCUMENT_POSITION_FOLLOWING));
      }));
      await checkpoint.scrollIntoViewIfNeeded();
      await noOverflow(page, `${prefix} checkpoint`);
      await screenshot(page, `${prefix}-checkpoint`, checkpoint);
    });

    await goto('course/week0');
    await check(`${prefix} course lecture checkpoint precedes this week's problems`, async () => {
      assert.match(await page.locator('[data-page-progress]').innerText(), /C# 入門コース\s*1\s*\/\s*10\s*ページ目/);
      await screenshot(page, `${prefix}-course-lecture`);
      assert.ok(await page.locator('[data-checkpoint]').evaluate((element) => {
        const problems = [...document.querySelectorAll('h2')].find((heading) => heading.textContent?.includes('今週の課題'));
        return !!problems && !!(element.compareDocumentPosition(problems) & Node.DOCUMENT_POSITION_FOLLOWING);
      }));
    });
    await goto(firstProblem);
    await check(`${prefix} course problem uses its week position and saved problem id`, async () => {
      assert.match(await page.locator('[data-page-progress]').innerText(), /第\s*0\s*週の課題\s*1\s*\/\s*4/);
      const marker = page.locator(`#starlight__sidebar a[href$="/${firstProblem}/"] [data-sidebar-complete]`).first();
      if (state === 'seeded') assert.match(await marker.textContent() ?? '', /✓/);
      else assert.equal(await marker.filter({ visible: true }).count(), 0);
      await screenshot(page, `${prefix}-course-problem`);
    });
    await goto();
    await check(`${prefix} resume chooses the first incomplete page in the last column`, async () => {
      const expected = state === 'seeded' ? secondProblem : 'course/week0';
      assert.match(await page.locator('[data-resume]').innerText(), /続きから/);
      assert.ok((await page.locator('[data-resume]').getAttribute('href')).endsWith(`/${expected}/`));
    });

    await goto(firstUnity);
    await check(`${prefix} Unity pages show their column progress and a checkpoint`, async () => {
      assert.match(await page.locator('[data-page-progress]').innerText(), /Unity/);
      assert.equal(await page.locator('[data-checkpoint]').count(), 1);
      await screenshot(page, `${prefix}-unity`);
    });
    await check(`${prefix} map opens scrolled to the current Unity region`, async () => {
      await page.locator('[data-map-open]').first().click();
      const current = page.locator('dialog[data-map-dialog] [data-map-region][data-current]').first();
      await current.waitFor({ state: 'visible' });
      assert.match(await current.innerText(), /Unity/);
      const box = await current.boundingBox();
      const dialogBox = await page.locator('dialog[data-map-dialog]').boundingBox();
      assert.ok(box && dialogBox && box.y < dialogBox.y + dialogBox.height && box.y + box.height > dialogBox.y,
        'The current region is outside the visible dialog');
      await noOverflow(page, `${prefix} Unity dialog`, 'dialog[data-map-dialog]');
      await noOverflow(page, `${prefix} Unity dialog body`, '.map-dialog-body');
      await page.keyboard.press('Escape');
    });
    await goto('get-started');
    await check(`${prefix} path overviews are excluded from page progress`, async () => {
      assert.equal(await page.locator('[data-page-progress]').count(), 0);
    });

    await goto('map');
    await check(`${prefix} map page includes all regions and three progress columns`, async () => {
      assert.equal(await page.locator('[data-progress-overview] progress').count(), 3);
      assert.equal(await page.locator('[data-knowledge-map]').count(), 1);
      const regions = await page.locator('[data-knowledge-map] [data-map-region]')
        .evaluateAll((elements) => elements.map((element) => element.dataset.mapRegion));
      assert.deepEqual(regions, getKnowledgeMap().map(({ id }) => id));
      assert.ok(await page.locator('[data-knowledge-map]').evaluate((element) =>
        element.matches('ol, ul') || !!element.querySelector('ol, ul')));
      const mapLink = page.locator('#starlight__sidebar a[href$="/map/"]').first();
      assert.ok(await mapLink.evaluate((element) => {
        const about = document.querySelector('#starlight__sidebar a[href$="/about/"]');
        return !!about && !!(element.compareDocumentPosition(about) & Node.DOCUMENT_POSITION_FOLLOWING);
      }));
      await page.locator('[data-knowledge-map]').scrollIntoViewIfNeeded();
      await screenshot(page, `${prefix}-map`, page.locator('[data-knowledge-map]'));
    });
    await check(`${prefix} rendered pages report no browser errors`, async () => assert.deepEqual(errors, []));
  } finally {
    await context.close();
  }
}

async function runStorageChecks(browser, site) {
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await page.goto(site.url);
    await page.evaluate((firstLesson) => {
      localStorage.clear();
      localStorage.setItem('cslearn:v1', JSON.stringify({ modules: { [firstLesson]: true },
        exercises: { oldExercise: true }, quizzes: { oldQuiz: 1 } }));
    }, firstLesson);
    await page.reload({ waitUntil: 'networkidle' });
    await check('legacy progress without problems renders all columns', async () => {
      assert.deepEqual(await page.locator('[data-progress-overview] progress').evaluateAll((bars) => bars.map((bar) => bar.value)), [1, 0, 0]);
    });
    await check('progress events refresh the overview without navigation', async () => {
      await page.evaluate(() => {
        localStorage.setItem('cslearn:v1', JSON.stringify({ modules: { 'course/week0': true } }));
        window.dispatchEvent(new Event('cslearn:progress'));
      });
      await page.waitForFunction(() => [...document.querySelectorAll('[data-progress-overview] progress')]
        .map((bar) => bar.value).join() === '0,1,0');
    });
    await page.goto(`${site.url}${currentLesson}/`, { waitUntil: 'networkidle' });
    await page.locator('[data-map-open]').first().click();
    await check('progress events refresh an already open map and sidebar', async () => {
      await page.evaluate(({ firstLesson }) => {
        localStorage.setItem('cslearn:v1', JSON.stringify({ modules: { [firstLesson]: true } }));
        window.dispatchEvent(new Event('cslearn:progress'));
      }, { firstLesson });
      await page.waitForFunction(() => document.querySelector('dialog[data-map-dialog]')?.textContent?.includes('途中'));
      assert.match(await page.locator(`#starlight__sidebar a[href$="/${firstLesson}/"] [data-sidebar-complete]`).first().textContent() ?? '', /✓/);
    });
  } finally {
    await context.close();
  }

  const unavailable = await browser.newContext();
  await unavailable.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Storage unavailable', 'SecurityError'); } });
  });
  const blockedPage = await unavailable.newPage();
  const errors = [];
  blockedPage.on('pageerror', (error) => errors.push({ message: error.message, stack: error.stack }));
  try {
    await check('unavailable storage keeps home progress and resume usable', async () => {
      await blockedPage.goto(site.url, { waitUntil: 'networkidle' });
      assert.equal(await blockedPage.locator('[data-progress-overview] progress').count(), 3);
      assert.match(await blockedPage.locator('[data-resume]').innerText(), /はじめての C# から始める/);
    });
    await check('unavailable storage keeps page progress and map usable', async () => {
      await blockedPage.goto(`${site.url}${currentLesson}/`, { waitUntil: 'networkidle' });
      await blockedPage.locator('[data-map-open]').first().click();
      await blockedPage.locator('dialog[data-map-dialog] [data-knowledge-map]').waitFor({ state: 'visible' });
      await blockedPage.keyboard.press('Escape');
      const knownThemeErrors = errors.filter((error) => error.message === 'Storage unavailable');
      assert.deepEqual(errors.filter((error) => !knownThemeErrors.includes(error)), []);
      if (knownThemeErrors.length) console.log(`既存の Starlight テーマ処理 ${knownThemeErrors.length} 件が保存先の利用不可を報告`);
    });
  } finally {
    await unavailable.close();
  }
}

// CodeMirror ships its own colors, so check what the browser actually uses in each theme.
async function runEditorColorChecks(browser, site) {
  for (const theme of ['dark', 'light']) {
    const context = await browser.newContext({ viewport: { width: 375, height: 900 }, colorScheme: theme });
    try {
      const page = await context.newPage();
      await page.goto(`${site.url}get-started/03-hello-world/`, { waitUntil: 'networkidle' });
      const editor = page.locator('learn-code').first();
      await editor.scrollIntoViewIfNeeded();
      await editor.locator('.cm-content').click();
      await check(`${theme} editor caret, line numbers and focus ring stand out`, async () => {
        assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
        const ratios = await editor.evaluate((element) => {
          const style = (selector) => getComputedStyle(element.querySelector(selector));
          const luminance = (color) => {
            const [r, g, b] = color.match(/[\d.]+/g).slice(0, 3).map((value) => {
              const channel = Number(value) / 255;
              return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          };
          const contrast = (first, second) => {
            const [low, high] = [luminance(first), luminance(second)].sort((a, b) => a - b);
            return (high + 0.05) / (low + 0.05);
          };
          const background = style('.cm-editor').backgroundColor;
          const gutters = style('.cm-gutters');
          return {
            caret: contrast(style('.cm-content').caretColor, background),
            lineNumbers: contrast(gutters.color, gutters.backgroundColor),
            gutterEdge: contrast(gutters.backgroundColor, background),
            focusRing: contrast(style('.cm-editor').outlineColor, background),
          };
        });
        assert.ok(ratios.caret >= 4.5, `caret ${ratios.caret}`);
        assert.ok(ratios.lineNumbers >= 4.5, `line numbers ${ratios.lineNumbers}`);
        assert.ok(ratios.gutterEdge < 1.5, `line number background differs from the editor ${ratios.gutterEdge}`);
        assert.ok(ratios.focusRing >= 3, `focus ring ${ratios.focusRing}`);
        await screenshot(page, `editor-${theme}`, editor);
      });
      await check(`${theme} site accent wins over Starlight and editor lines have no extra gap`, async () => {
        assert.equal(await page.locator('html').evaluate((element) =>
          getComputedStyle(element).getPropertyValue('--sl-color-accent').trim()), theme === 'dark' ? '#9e85ff' : '#512bd4');
        const lines = await editor.locator('.cm-line').evaluateAll((elements) =>
          elements.slice(0, 2).map((element) => element.getBoundingClientRect()).map(({ top, bottom }) => ({ top, bottom })));
        assert.ok(Math.abs(lines[1].top - lines[0].bottom) < 1, `gap ${lines[1].top - lines[0].bottom}`);
      });
    } finally {
      await context.close();
    }
  }
}

async function main() {
  await access(path.join(root, 'dist/index.html'));
  if (screenshots) await mkdir(screenshots, { recursive: true });
  const counts = await countsFromContent();
  const site = await startStaticServer();
  const browser = await chromium.launch({ headless: true });
  try {
    for (const width of [375, 1280]) {
      for (const theme of ['dark', 'light']) {
        for (const state of ['empty', 'seeded']) {
          await runViewport(browser, site, counts, width, theme, state);
        }
      }
    }
    await runStorageChecks(browser, site);
    await runEditorColorChecks(browser, site);
    console.log(`\n結果 ${passed} 成功 / 0 失敗 / スクリーンショット ${imageCount} 枚`);
    if (screenshots) console.log(`保存先 ${screenshots}`);
  } finally {
    await browser.close();
    await site.close();
  }
}

main().catch((error) => {
  console.error(`進捗検証に失敗しました (${passed} 成功後)。`, error);
  process.exitCode = 1;
});
