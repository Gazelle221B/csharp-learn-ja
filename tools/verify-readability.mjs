/**
 * 代表ページの読みやすさと操作しやすさを、Chromium で実測します。
 *
 *   node tools/verify-readability.mjs [--root <dist>] [--report <file.json>] [--observe] [--workshops | --all | --page <route> ...]
 *
 * 既定では、基準から外れた箇所があると終了コード 1 になります。
 * --observe は記録だけを行い、基準から外れていても 0 で終わります。
 * ただし、ページを開けない・測る要素がないといった計測の失敗は、--observe でも 1 です。
 */
import { isMain } from './is-main.mjs';
import { workshops } from '../src/data/workshops.mjs';
import { access, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { collectPages, fragmentRoutes, preparePage } from './check-visual-ratio.mjs';
import {
  checkCoverage, criteria, evaluateJourney, evaluateSample, exemptions, groupFailures, inspectPage, rules, summarizeSample,
} from './readability-model.mjs';
import { startStaticServer } from './static-server.mjs';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const firstLesson = 'get-started/01-what-is-csharp/';
const notice = '画面の寸法・色・文字数・操作数の実測値です。理解度や頭の負担そのものではなく、その手掛かり（代理指標）です。';

/** targets は、測れていなければ失敗にする操作部品です。空の画面が「問題なし」になるのを防ぎます。 */
export const pages = [
  { route: '', label: 'トップ', targets: ['main a[href]'] },
  { route: 'get-started/', label: '学習パスの入口', targets: ['[data-lesson-map] a'] },
  { route: 'associate/', label: 'コースの入口', targets: ['[data-tier-next]', '[data-lesson-map] a'] },
  { route: 'unity-associate/', label: 'Unity 版コースの入口', targets: ['[data-tier-next]', '[data-lesson-map] a'] },
  { route: firstLesson, label: '最初の単元', body: true,
    targets: ['[data-action="run"]', '[data-action="grade"]', '[data-complete-module]', '[data-map-open]', 'label.quiz-choice'] },
  { route: 'course/week0/umbrella-tag/', label: 'コース課題', body: true, targets: ['[data-action="check"]'] },
  { route: 'map/', label: '知識マップ', targets: ['[data-map-pages]'] },
  { route: 'unity/basics/01-game-objects-and-scripts/', label: 'Unity のレッスン', body: true, targets: ['[data-complete-module]'] },
  { route: 'unity/rendering/18-realtime-gi-probe-volumes-lod-groups/', label: '長いパスと題名', body: true, targets: ['[data-complete-module]'] },
  { route: 'reference/keywords/', label: '表が中心のページ', targets: ['button'] },
];

// Keep the reference set comparable with the original build. The extended run also
// measures every workshop, its overview, the glossary and the updated C# units.
export function workshopPages() {
  const lesson = (route, label) => ({ route: route + '/', label, body: true,
    targets: ['[data-action="run"]', '[data-action="grade"]', '[data-complete-module]', 'label.quiz-choice'] });
  return [
    ...pages,
    { route: 'professional/', label: 'プロフェッショナルコース', targets: ['[data-tier-next]', '[data-lesson-map] a'] },
    { route: 'expert/', label: 'エキスパートコース', targets: ['[data-tier-next]', '[data-lesson-map] a'] },
    { route: 'drill/', label: '毎日5問の C#', targets: ['[data-drill-start]', '[data-placement]', '[data-drill-map] summary'] },
    { route: 'glossary/', label: '用語集', targets: ['[data-glossary-filter]', '[data-glossary-page]'] },
    { route: 'reference/errors/', label: 'エラーの読み方の一覧', targets: ['[data-error-learn]'] },
    lesson('oop/08-generics', 'ジェネリック'),
    lesson('oop/09-namespaces', '名前空間'),
    lesson('types/03-nullable', 'null 許容型'),
    lesson('functional-and-linq/01-delegates-and-lambdas', '関数と変数'),
    lesson('game-patterns/12-bytecode', '式の評価と命令列'),
    lesson('game-patterns/15-data-locality', 'データの並べ方と ECS'),
    { route: 'missing-semester/07-version-control/', label: 'Git で共有する', body: true,
      targets: ['[data-complete-module]', 'label.quiz-choice'] },
    ...workshops.flatMap(({ slug, title, lessons }) => [
      { route: slug + '/', label: title, targets: ['[data-lesson-map] a'] },
      ...lessons.map(({ page, label }) => lesson(page, label)),
    ]),
  ];
}

/** 全ページでも、教材ごとの検査対象と地図の部品の扱いを変えない。 */
export function selectSitePages(routes) {
  const requirements = new Map(workshopPages().map((page) => [page.route, page]));
  return routes.filter((route) => !fragmentRoutes.has(route))
    .map((route) => requirements.get(route) ?? { route, label: route, targets: [] });
}

/** `/`・`reference/errors`・`/reference/errors/` を、サイトの中の道筋(トップは空、ほかは `/` で終わる)にそろえる。 */
export function normalizeRoute(route) {
  const trimmed = route.trim().replace(/^\/+|\/+$/g, '');
  return trimmed ? `${trimmed}/` : '';
}

/**
 * --page で選んだページ。測らない部品(地図のダイアログに読み込む HTML など)を選んだら、
 * 0 ページのまま合格にしないよう、エラーにする。
 */
export function selectPages(routes) {
  // 空や空白だけ(変数の設定漏れなど)をトップと取り違えない。トップは `/` で指定する
  if (routes.some((route) => !route.trim())) throw new Error('--page に空の道筋を指定しました。トップは / で指定してください。');
  const normalized = [...new Set(routes.map(normalizeRoute))];
  const excluded = normalized.filter((route) => fragmentRoutes.has(route));
  if (excluded.length) throw new Error(`--page に測らない部品を指定しました: ${excluded.join(', ')}`);
  const selected = selectSitePages(normalized);
  if (!selected.length) throw new Error('--page に測るページがありません。');
  return selected;
}

const screens = {
  320: { width: 320, height: 640, touch: true },
  375: { width: 375, height: 667, touch: true },
  768: { width: 768, height: 1024, touch: true },
  1280: { width: 1280, height: 800, touch: false },
};

/** 明暗で変わるのは色だけなので、暗い画面は狭い幅と広い幅の 2 つに絞ります。 */
export const variants = [
  ...[320, 375, 768, 1280].map((width) => ({ ...screens[width], theme: 'light', scale: 1 })),
  ...[375, 1280].map((width) => ({ ...screens[width], theme: 'dark', scale: 1 })),
  ...[375, 1280].map((width) => ({ ...screens[width], theme: 'light', scale: 2 })),
];

const attempts = 3;
const attemptTimeoutMs = 60_000;

async function withTimeout(promise, label) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${attemptTimeoutMs / 1000} 秒以内に測れませんでした: ${label}`)), attemptTimeoutMs);
  });
  promise.catch(() => {});
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

async function openContext(browser, { width, height, touch, theme }) {
  const context = await browser.newContext({
    viewport: { width, height }, isMobile: touch, hasTouch: touch, colorScheme: theme, reducedMotion: 'reduce',
  });
  await context.addInitScript((value) => localStorage.setItem('starlight-theme', value), theme);
  return context;
}

async function openPage(context, { scale }) {
  const page = await context.newPage();
  if (scale !== 1) {
    // ブラウザの「文字サイズ」設定と同じで、rem で書かれた画面幅の区切りも一緒に動きます。
    const session = await context.newCDPSession(page);
    await session.send('Page.enable');
    await session.send('Page.setFontSizes', { fontSizes: { standard: 16 * scale, fixed: 13 * scale } });
  }
  return page;
}

async function visit(page, url) {
  const response = await page.goto(url, { waitUntil: 'load' });
  if (!response?.ok()) throw new Error(`HTTP ${response?.status()}`);
}

async function toTop(page) {
  await page.evaluate(async () => {
    // An editor may have mounted behind the initial sweep. CodeMirror only lays out
    // wrapped line numbers at the actual font size after it enters the viewport.
    const paint = () => new Promise((resolve) => requestAnimationFrame(resolve));
    for (const editor of document.querySelectorAll('.cm-editor')) {
      if (!editor.checkVisibility()) continue;
      editor.scrollIntoView({ block: 'center', behavior: 'instant' });
      await paint();
      await paint();
      await paint();
    }
    scrollTo({ top: 0, behavior: 'instant' });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function measure(context, variant, url, options, prepare = preparePage) {
  for (let attempt = 1; ; attempt++) {
    const page = await openPage(context, variant);
    try {
      return await withTimeout((async () => {
        await visit(page, url);
        const applied = await page.evaluate(() => ({
          theme: document.documentElement.dataset.theme, fontPx: parseFloat(getComputedStyle(document.documentElement).fontSize),
        }));
        if (applied.theme !== variant.theme) throw new Error(`配色が ${variant.theme} になりません（${applied.theme}）。`);
        if (variant.scale !== 1 && applied.fontPx < 16 * variant.scale - 0.5) {
          throw new Error(`ブラウザの文字サイズ設定が反映されません（${applied.fontPx}px）。`);
        }
        await prepare(page);
        await toTop(page);
        return { ...variant, ...await page.evaluate(inspectPage, options) };
      })(), `${url} ${variant.width}px`);
    } catch (error) {
      const transient = error.name === 'TimeoutError' || /秒以内に測れません|Timeout/.test(error.message);
      if (!transient || attempt >= attempts) throw error;
    } finally {
      await page.close().catch(() => {});
    }
  }
}

/** ページ本体にあるリンクを、上から順に返します。位置は今の画面の上端からの距離です。 */
export function collectLinks() {
  return [...document.querySelectorAll('main a[href]')].map((element, index) => {
    const box = element.getBoundingClientRect();
    const classes = [...element.classList].filter((name) => !/^astro-|^not-content$/.test(name)).slice(0, 2).map((name) => `.${name}`).join('');
    const data = [...element.attributes].find(({ name }) => name.startsWith('data-') && !name.startsWith('data-astro'));
    // 浮いているボタンなどが上に重なっていないかを、格子状の 15 点で確かめます。
    let coveredBy = null;
    for (let row = 1; row <= 5 && !coveredBy; row += 2) for (let column = 1; column <= 9 && !coveredBy; column += 2) {
      const hit = document.elementFromPoint(box.left + box.width * column / 10, box.top + box.height * row / 6);
      if (hit && !element.contains(hit) && !hit.contains(element)) coveredBy = hit.closest('a, button')?.innerText.trim() || hit.localName;
    }
    return {
      index, href: element.href, coveredBy, text: element.innerText.replace(/\s+/g, ' ').trim().slice(0, 40),
      selector: `main a${classes}${data ? `[${data.name}]` : ''}`,
      top: Math.round(box.top), bottom: Math.round(box.bottom),
      shown: element.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && box.width > 1 && box.height > 1
        && !element.matches('.sl-anchor-link'),
    };
  }).filter(({ shown }) => shown).map(({ shown, ...link }) => link);
}

async function follow(page, link) {
  const before = page.url();
  await page.locator('main a[href]').nth(link.index).click();
  if (link.href !== before) await page.waitForURL(link.href);
  await page.waitForLoadState('load');
}

/**
 * 初めて開いた人が、ページ内のリンクだけで最初の単元に着くまでの操作数を数えます。
 * shortest … いちばん少ない操作数。見つけた道は実際に押して確かめます。
 * firstChoice … 迷わず「いま見えている先頭のリンク」を押し続けた場合の操作数。
 */
export async function measureJourney(browser, site, variant, { target = firstLesson, pageLimit = 40, stepLimit = 6 } = {}) {
  const goal = site.url + target;
  const isGoal = (href) => href.split('#')[0] === goal;
  const context = await openContext(browser, variant);
  try {
    const page = await openPage(context, variant);
    await visit(page, site.url);
    const home = await page.evaluate(collectLinks);

    let queue = [{ url: site.url, trail: [] }];
    const seen = new Set([site.url]);
    let explored = 0;
    let found;
    while (queue.length && !found && explored < pageLimit) {
      const { url, trail } = queue.shift();
      const links = url === site.url ? home : (await visit(page, url), await page.evaluate(collectLinks));
      explored++;
      const last = links.find(({ href }) => isGoal(href));
      if (last) { found = [...trail, last]; break; }
      for (const link of links) {
        const next = link.href.split('#')[0];
        if (!next.startsWith(site.url) || seen.has(next)) continue;
        seen.add(next);
        queue.push({ url: next, trail: [...trail, link] });
      }
    }
    const shortest = { clicks: null, explored, trail: [] };
    if (found) {
      await visit(page, site.url);
      for (const link of found) await follow(page, link);
      if (!isGoal(page.url())) throw new Error(`最短の道を押しても最初の単元に着きません: ${page.url()}`);
      Object.assign(shortest, {
        clicks: found.length, top: found[0].top, bottom: found[0].bottom, visibleAtStart: found[0].top >= 0 && found[0].bottom <= variant.height, coveredBy: found[0].coveredBy,
        trail: found.map(({ selector, text }) => ({ selector, text })),
      });
    }

    const firstChoice = { clicks: null, trail: [] };
    await visit(page, site.url);
    const pressed = new Set([page.url()]);
    while (firstChoice.trail.length < stepLimit) {
      const link = (await page.evaluate(collectLinks)).find(({ href, top }) =>
        top >= 0 && href.startsWith(site.url) && !pressed.has(href));
      if (!link) break;
      pressed.add(link.href);
      await follow(page, link);
      firstChoice.trail.push({ selector: link.selector, text: link.text });
      if (isGoal(page.url())) { firstChoice.clicks = firstChoice.trail.length; break; }
    }
    return { width: variant.width, height: variant.height, shortest, firstChoice };
  } finally {
    await context.close();
  }
}

/** スマホのメニューを開いた状態。隠れている間は測れないので、実際に押して開きます。 */
async function openMenu(page) {
  await preparePage(page);
  await toTop(page);
  await page.locator('button[popovertarget="starlight__sidebar"], starlight-menu-button button').first().click();
  const sidebar = page.locator('#starlight__sidebar');
  await sidebar.locator('a[aria-current="page"]').waitFor({ state: 'visible' });
  // Also exercise a second, initially collapsed group so nested links are measured.
  const course = sidebar.locator('details:has(a[href$="/course/"])').first();
  if (!await course.evaluate((element) => element.open)) await course.locator(':scope > summary').click();
  await course.locator('a[href$="/course/"]').first().waitFor({ state: 'visible' });
}

export async function measureReadability({ root, onProgress = () => {}, selected = pages }) {
  const site = await startStaticServer({ root });
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const version = browser.version();
    const required = [...new Set(selected.flatMap(({ targets }) => targets))];
    const samples = [];
    const errors = [];
    const note = (where, error) => errors.push(`${where}: ${error.message ?? error}`);

    // 見る条件ごとに 1 つの画面を使い、4 つまで同時に進めます。
    const jobs = variants.map((variant) => async () => {
      const context = await openContext(browser, variant);
      try {
        for (const page of selected) {
          const where = `${page.label}（${page.route || '/'}）${describeVariant(variant)}`;
          try {
            const sample = await measure(context, variant, site.url + page.route, { withContrast: variant.scale === 1, required });
            samples.push({ route: page.route, state: 'page', sample });
            for (const error of checkCoverage(sample, page)) note(where, error);
          } catch (error) { note(where, error); }
          onProgress();
        }
        if (variant.touch && variant.width < 600 && variant.scale === 1) {
          const where = `開いたメニュー ${describeVariant(variant)}`;
          try {
            const sample = await measure(context, variant, site.url + firstLesson,
              { within: '#starlight__sidebar', required: ['a[href]'] }, openMenu);
            samples.push({ route: firstLesson, state: 'menu', sample });
            for (const error of checkCoverage(sample, { targets: ['a[href]'] })) note(where, error);
          } catch (error) { note(where, error); }
        }
      } finally {
        await context.close();
      }
    });
    const journeys = [];
    for (const variant of variants.filter(({ theme, scale }) => theme === 'light' && scale === 1)) {
      jobs.push(async () => {
        try {
          journeys.push(await measureJourney(browser, site, variant));
        } catch (error) { note(`最初の単元への道 ${describeVariant(variant)}`, error); }
      });
    }
    await Promise.all(Array.from({ length: 4 }, async () => {
      for (let job = jobs.shift(); job; job = jobs.shift()) await job();
    }));
    journeys.sort((a, b) => a.width - b.width);
    return { version, samples, journeys, errors: errors.sort(), selected };
  } finally {
    await browser?.close();
    await site.close();
  }
}

const describeVariant = ({ width, theme, scale }) =>
  `${width}px・${theme === 'dark' ? '暗' : '明'}${scale === 1 ? '' : `・文字 ${scale * 100}%`}`;

const sumCounts = (items) => items.reduce((total, counts) => {
  for (const [reason, count] of Object.entries(counts)) total[reason] = (total[reason] ?? 0) + count;
  return total;
}, {});
const extreme = (pick, values) => {
  const known = values.filter((value) => value !== null && value !== undefined);
  return known.length ? pick(...known) : null;
};

export function buildReport({ version, samples, journeys, errors, selected = pages }, { source, measuredAt = new Date().toISOString() }) {
  const order = new Map(selected.map(({ route }, index) => [route, index]));
  const rank = ({ route, state, sample }) =>
    [state === 'menu' ? 1 : 0, order.get(route), sample.scale, sample.theme === 'dark' ? 1 : 0, sample.width];
  const sorted = [...samples].sort((a, b) => {
    const [first, second] = [rank(a), rank(b)];
    const index = first.findIndex((value, i) => value !== second[i]);
    return index < 0 ? 0 : first[index] - second[index];
  });
  const entries = sorted.flatMap(({ route, state, sample }) => evaluateSample(sample).map((failure) =>
    ({ failure, route: route || '/', width: sample.width, theme: sample.theme, scale: sample.scale, state })));
  for (const journey of journeys) {
    for (const failure of evaluateJourney(journey)) entries.push({ failure, route: '/', width: journey.width, theme: 'light', scale: 1, state: 'page' });
  }
  const failures = groupFailures(entries);
  const measured = sorted.map(({ route, state, sample }) => ({
    route: route || '/', state, width: sample.width, height: sample.height, theme: sample.theme, scale: sample.scale, touch: sample.touch,
    ...summarizeSample(sample),
  }));
  const normal = measured.filter(({ scale, state }) => scale === 1 && state === 'page');
  const overview = {
    bodyFontPxMin: extreme(Math.min, normal.map(({ body }) => body.fontPxMin)),
    bodyLineHeightMin: extreme(Math.min, normal.map(({ body }) => body.lineHeightMin)),
    bodyLineCharsMax: extreme(Math.max, normal.map(({ body }) => body.lineCharsMax)),
    contrastMin: extreme(Math.min, measured.map(({ contrast }) => contrast?.min)),
    contrastMeasured: measured.reduce((sum, { contrast }) => sum + (contrast?.measured ?? 0), 0),
    contrastBelow: measured.reduce((sum, { contrast }) => sum + (contrast?.below ?? 0), 0),
    contrastExcluded: sumCounts(measured.flatMap(({ contrast }) => contrast ? [contrast.excluded] : [])),
    targetsMeasured: measured.reduce((sum, { targets }) => sum + targets.measured, 0),
    targetsFailed: measured.reduce((sum, { targets }) => sum + targets.failed, 0),
    targetsFailedByArea: sumCounts(measured.map(({ targets }) => targets.failedByArea)),
    targetsBelow48: measured.reduce((sum, { targets }) => sum + targets.below48, 0),
    targetsExcluded: sumCounts(measured.map(({ targets }) => targets.excluded)),
    overflowingScreens: measured.filter(({ overflowPx }) => overflowPx > criteria.overflowPx).length,
    clippedTexts: measured.reduce((sum, { clippedTexts }) => sum + clippedTexts, 0),
    narrowTexts: measured.reduce((sum, { narrowTexts }) => sum + narrowTexts, 0),
    home: normal.filter(({ route, theme }) => route === '/' && theme === 'light').map(({ width, height, firstView, longest, pageScreens }) =>
      ({ width, height, ...firstView, pageLongest: longest, pageScreens })),
    firstLesson: journeys.map(({ width, height, shortest, firstChoice }) => ({
      width, height, shortestClicks: shortest.clicks, visibleAtStart: shortest.visibleAtStart ?? null, bottomPx: shortest.bottom ?? null, coveredBy: shortest.coveredBy ?? null,
      firstChoiceClicks: firstChoice.clicks,
    })),
  };
  const byRule = Object.fromEntries(Object.keys(rules).map((rule) => {
    const matching = failures.filter((failure) => failure.rule === rule);
    return [rule, { places: matching.length, occurrences: matching.reduce((sum, { count }) => sum + count, 0) }];
  }));
  return {
    schemaVersion: 1, tool: 'verify-readability', notice, source, measuredAt, browser: `Chromium ${version}`,
    criteria, rules, exemptions,
    conditions: { pages: selected.map(({ route, label }) => ({ route: route || '/', label })), screens: variants },
    result: { passed: !failures.length && !errors.length, screens: measured.length, places: failures.length,
      occurrences: failures.reduce((sum, { count }) => sum + count, 0), byRule, errors },
    overview, failures, journeys, screens: measured,
  };
}

const listed = (counts) => Object.entries(counts).map(([reason, count]) => `${reason} ${count}`).join(' / ') || 'なし';

/** 各ページでいちばん長い説明。短くできる場所を探す手掛かりで、長さだけで合否は決めません。 */
function longestDescription({ screens: measured }) {
  const found = measured.filter(({ width, theme, scale, state, longest }) =>
    width === 375 && theme === 'light' && scale === 1 && state === 'page' && longest.description)
    .sort((a, b) => b.longest.description.characters - a.longest.description.characters).slice(0, 3);
  return ['長い説明（上位 3 ページ）', ...found.map(({ route, longest: { description } }) =>
    `  ${description.characters} 字 ${route} ${description.selector}「${description.text.slice(0, 24)}…」`)];
}

export function formatReport(report, { limit = 12 } = {}) {
  const { overview, result, failures } = report;
  const lines = [
    `読みやすさ・操作しやすさの実測 ${result.screens} 画面（${report.conditions.pages.length} ページ / ${report.browser}）`,
    `※ ${report.notice}`, '',
    `本文         最小 ${overview.bodyFontPxMin}px / 行間 最小 ${overview.bodyLineHeightMin} 倍 / 1 行 最大 ${overview.bodyLineCharsMax} 字`,
    `明るさの差   最小 ${overview.contrastMin}:1 / 基準未満 ${overview.contrastBelow} / 測定 ${overview.contrastMeasured}`,
    `             対象外 ${listed(overview.contrastExcluded)}`,
    `押せる範囲   基準未満 ${overview.targetsFailed}（${listed(overview.targetsFailedByArea)}） / 測定 ${overview.targetsMeasured}`,
    `             対象外 ${listed(overview.targetsExcluded)}`,
    `はみ出し     横 ${overview.overflowingScreens} 画面 / 文字の切れ ${overview.clippedTexts} / つぶれた列の文字 ${overview.narrowTexts}`,
    'トップの最初の画面',
    ...overview.home.map(({ width, height, mainChoices, aroundChoices, longestHeading, longestDescription, pageScreens }) =>
      `  ${width}×${height}: 本体の選択 ${mainChoices} / 周囲の選択 ${aroundChoices} / 見出し 最長 ${longestHeading?.characters ?? 0} 字 / 説明 最長 ${longestDescription?.characters ?? 0} 字 / ページ全体 ${pageScreens} 画面分`),
    ...longestDescription(report),
    '最初の単元まで',
    ...report.journeys.map(({ width, height, shortest, firstChoice }) =>
      `  ${width}×${height}: 最短 ${shortest.clicks ?? 'たどれず'} 操作${shortest.clicks ? `（入口「${shortest.trail[0].text}」は${!shortest.visibleAtStart ? `下端 ${shortest.bottom}px で最初の画面に入らない` : shortest.coveredBy ? `最初の画面で「${shortest.coveredBy}」が重なる` : '最初の画面で全体を押せる'}）` : ''}`
      + ` / 先頭のリンクを順に押すと ${firstChoice.clicks ?? `${firstChoice.trail.length} 操作では着かず`}${firstChoice.clicks ? ' 操作' : ''}`),
  ];
  for (const [rule, title] of Object.entries(rules)) {
    const matching = failures.filter((failure) => failure.rule === rule);
    if (!matching.length) { lines.push('', `合格 ${title}`); continue; }
    lines.push('', `不合格 ${title}: ${matching.length} か所（延べ ${result.byRule[rule].occurrences}）`);
    for (const { selector, value, limit: expected, detail, worstAt, count, routes } of matching.slice(0, limit)) {
      lines.push(`  ${selector}`, `    ${value}（基準 ${expected}）${detail} … ${routes.length} ページ・延べ ${count}、最も悪いのは ${worstAt.route} ${describeVariant(worstAt)}${worstAt.state === 'menu' ? '・メニュー' : ''}`);
    }
    if (matching.length > limit) lines.push(`  ほか ${matching.length - limit} か所（--report の JSON に全件）`);
  }
  if (result.errors.length) lines.push('', '計測の失敗', ...result.errors.map((error) => `  ${error}`));
  return lines.join('\n');
}

export function exitCode(report, { observe = false } = {}) {
  if (report.result.errors.length) return 1;
  return report.failures.length && !observe ? 1 : 0;
}

async function main() {
  const { values } = parseArgs({
    options: { root: { type: 'string' }, report: { type: 'string' }, observe: { type: 'boolean' }, workshops: { type: 'boolean' }, all: { type: 'boolean' },
      page: { type: 'string', multiple: true }, help: { type: 'boolean' } },
  });
  if (values.help) {
    console.log('node tools/verify-readability.mjs [--root <dist>] [--report <file.json>] [--observe] [--workshops | --all | --page <route> ...]');
    return;
  }
  const root = path.resolve(values.root ?? path.join(projectRoot, 'dist'));
  await access(path.join(root, 'index.html')).catch(() => {
    throw new Error(`${root} に index.html がありません。先に npm run build を実行するか、--root を確認してください。`);
  });
  if ([values.all, values.workshops, values.page].filter(Boolean).length > 1) {
    throw new Error('--all・--workshops・--page はどれか 1 つを指定してください。');
  }
  // --page は、変えたページだけを測る(例: --page reference/errors/)。拡張検査と同じ測る部品を使う
  const selected = values.all ? selectSitePages(await collectPages(root))
    : values.workshops ? workshopPages()
      : values.page ? selectPages(values.page)
        : pages;
  const total = variants.length * selected.length;
  let done = 0;
  const started = performance.now();
  const measurements = await measureReadability({ root, selected, onProgress: () => {
    if (++done % 16 === 0) console.log(`計測済み ${done}/${total}`);
  } });
  const report = buildReport(measurements, { source: root.split(path.sep).slice(-2).join('/') });
  console.log(`\n${formatReport(report)}`);
  if (values.report) {
    const file = path.resolve(values.report);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, `${JSON.stringify(report, null, 2)}\n`);
    console.log(`\n記録 ${file}`);
  }
  const { places, occurrences, errors } = report.result;
  console.log(`\n結果 基準外 ${places} か所（延べ ${occurrences}） / 計測の失敗 ${errors.length} / ${((performance.now() - started) / 1000).toFixed(0)} 秒${values.observe ? ' / 観測のみ' : ''}`);
  process.exitCode = exitCode(report, values);
}

if (isMain(import.meta)) {
  main().catch((error) => {
    console.error(`読みやすさの計測に失敗しました。${error.stack ?? error.message}`);
    process.exitCode = 1;
  });
}
