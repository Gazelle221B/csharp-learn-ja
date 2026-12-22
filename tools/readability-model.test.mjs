import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import {
  checkCoverage, contrastRatio, evaluateContrast, evaluateJourney, evaluateSample, groupFailures, inspectPage, median, over,
  requiredContrast, requiredTarget, resolveColors, summarizeSample, targetIsSmall, targetSize,
} from './readability-model.mjs';
import {
  buildReport, collectLinks, exitCode, formatReport, normalizeRoute, pages, selectPages, selectSitePages, variants, workshopPages,
} from './verify-readability.mjs';

const white = [255, 255, 255, 1];
const black = [0, 0, 0, 1];
const near = (actual, expected, tolerance = 0.01) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} は ${expected} ± ${tolerance} の外`);

let browser;
before(async () => { browser = await chromium.launch({ headless: true }); });
after(async () => { await browser?.close(); });

async function inspect(html, { width = 400, height = 600, options } = {}) {
  const page = await browser.newPage({ viewport: { width, height } });
  try {
    await page.setContent(`<!doctype html><style>body{margin:0;font:16px/1.8 sans-serif;background:#fff;color:#000}p{margin:0}</style><body>${html}`);
    const sample = await page.evaluate(inspectPage, options);
    return { width, height, theme: 'light', scale: 1, touch: true, ...sample };
  } finally {
    await page.close();
  }
}
const failed = (sample, rule) => evaluateSample(sample).filter((failure) => failure.rule === rule);
const clean = (changes = {}) => ({
  width: 375, height: 667, theme: 'light', scale: 1, touch: true, pageHeight: 667,
  body: [{ selector: 'p', text: '本文', characters: 40, fontPx: 16, lineHeight: 1.8, lines: 2, lineChars: 40 }],
  narrow: [], fields: [{ selector: 'textarea', fontPx: 16 }],
  texts: [{ selector: 'p', text: '本文', color: black, layers: [{ color: white, opacity: 1 }], fontPx: 16, fontWeight: 400, count: 1 }], textExempt: {},
  targets: [{ selector: 'button', area: 'main', text: '実行', width: 60, height: 48 }], targetExempt: {},
  overflow: { scrollWidth: 375, clientWidth: 375, hidden: false, offenders: [] }, clipped: [],
  firstView: { mainChoices: 1, aroundChoices: 0, headings: 1, longestHeading: null, longestDescription: null },
  longest: { heading: null, description: null }, smallestText: null, required: { button: 1 }, ...changes,
});

// ---------------------------------------------------------------- 計算

test('明るさの差は WCAG の既知の値と一致する', () => {
  near(contrastRatio(black, white), 21);
  near(contrastRatio(white, white), 1);
  near(contrastRatio([119, 119, 119], white), 4.48);
  near(contrastRatio([118, 118, 118], white), 4.54);
});

test('半透明の文字と背景、要素全体の opacity を外側まで重ねる', () => {
  assert.deepEqual(over([0, 0, 0, 0.5], white).map(Math.round), [128, 128, 128, 1]);
  const plain = resolveColors(black, [{ color: [0, 0, 0, 0.5], opacity: 1 }, { color: white, opacity: 1 }]);
  near(plain.background[0], 127.5);
  // 黒い箱と白い文字を半分の濃さにすると、白い土台では文字は白のまま、箱だけ灰色になります。
  const group = resolveColors(white, [{ color: black, opacity: 0.5 }, { color: white, opacity: 1 }]);
  near(group.text[0], 255);
  near(group.background[0], 127.5);
  // 半透明の箱の中にある不透明の箱は、外側の opacity も受けます。
  const nested = resolveColors(black, [{ color: white, opacity: 1 }, { color: [0, 0, 0, 0], opacity: 0.5 }, { color: white, opacity: 1 }]);
  near(nested.text[0], 127.5);
});

test('大きな文字だけ 3:1 を使う', () => {
  assert.equal(requiredContrast(16, 400), 4.5);
  assert.equal(requiredContrast(18.5, 700), 4.5);
  assert.equal(requiredContrast(18.67, 700), 3);
  assert.equal(requiredContrast(23.9, 400), 4.5);
  assert.equal(requiredContrast(24, 400), 3);
});

test('基準ちょうどは合格し、わずかでも下回れば不合格にする', () => {
  const text = (color) => ({ selector: 'p', text: '文字', color, layers: [{ color: white, opacity: 1 }], fontPx: 16, fontWeight: 400, count: 1 });
  assert.deepEqual(evaluateContrast([text([118, 118, 118, 1]), text([119, 119, 119, 1])]).map(({ passed }) => passed), [true, false]);
  assert.equal(failed(clean({ texts: [text([119, 119, 119, 1])] }), 'contrast')[0].value, '4.47:1');
  assert.equal(targetIsSmall({ width: 48, height: 48 }, 48), false);
  assert.equal(targetIsSmall({ width: 48, height: 47.9 }, 48), true);
  assert.equal(targetIsSmall({ width: 200, height: 44, hitWidth: 120, hitHeight: 45 }, 48), true);
});

test('見た目の外まで反応する部品は、反応する広さで判定する', () => {
  const word = { width: 30, height: 20, hitWidth: 48, hitHeight: 47 };
  assert.deepEqual(targetSize(word), { width: 48, height: 47 });
  assert.equal(targetIsSmall(word, 48), false);
  assert.deepEqual(targetSize({ width: 44, height: 44, hitWidth: 45, hitHeight: 45 }), { width: 44, height: 44 });
});

test('24px の下限は、マウスで使う常設の目次だけに使う', () => {
  assert.equal(requiredTarget({ area: 'sidebar' }, { touch: false }), 24);
  assert.equal(requiredTarget({ area: 'toc' }, { touch: false }), 24);
  assert.equal(requiredTarget({ area: 'sidebar' }, { touch: true }), 48);
  assert.equal(requiredTarget({ area: 'main' }, { touch: false }), 48);
  assert.equal(requiredTarget({ area: 'header' }, { touch: false }), 48);
});

test('基準を満たす画面は失敗がなく、外れた項目はそれぞれの規則で見つかる', () => {
  assert.deepEqual(evaluateSample(clean()), []);
  const block = clean().body[0];
  const cases = {
    'body-font-size': { body: [{ ...block, fontPx: 15 }] },
    'body-line-height': { body: [{ ...block, lineHeight: 1.5 }] },
    'body-line-length': { body: [{ ...block, lineChars: 43 }] },
    'narrow-text': { narrow: [{ selector: 'td', text: '開発環境を用意する', characters: 9, lines: 9, lineChars: 1 }] },
    'input-font-size': { fields: [{ selector: 'input', fontPx: 14 }] },
    'target-size': { targets: [{ selector: 'button', area: 'main', text: '', width: 48, height: 44 }] },
    'target-covered': { targets: [{ selector: 'button', area: 'main', text: '', width: 48, height: 48, coveredBy: 'button.ai' }] },
    overflow: { overflow: { scrollWidth: 390, clientWidth: 375, hidden: false, offenders: [] } },
    'clipped-text': { clipped: [{ selector: 'span', by: 'a', text: '題名', excess: 9 }] },
  };
  for (const [rule, changes] of Object.entries(cases)) {
    assert.deepEqual(evaluateSample(clean(changes)).map((failure) => failure.rule), [rule], rule);
  }
  // 文字を 200% にした試料では、本文も 2 倍になっていなければ不合格です。
  assert.equal(failed(clean({ scale: 2 }), 'body-font-size').length, 1);
  // 入力欄の下限はスマホの幅だけの決まりです。
  assert.equal(failed(clean({ width: 1280, fields: [{ selector: 'input', fontPx: 14 }] }), 'input-font-size').length, 0);
  // 隠して消したはみ出しも見逃しません。
  assert.equal(failed(clean({ overflow: { scrollWidth: 375, clientWidth: 375, hidden: true, offenders: [{ selector: 'table', excess: 30 }] } }), 'overflow')[0].selector, 'table');
});

test('測る要素がない画面は、計測の失敗として報告する', () => {
  assert.deepEqual(checkCoverage(clean(), { body: true, targets: ['button'] }), []);
  const empty = clean({ body: [], texts: [], targets: [], required: {} });
  assert.equal(checkCoverage(empty, { body: true, targets: ['button'] }).length, 4);
  // 色を測らない拡大の試料では、色の件数を求めません。
  assert.deepEqual(checkCoverage(clean({ texts: null }), {}), []);
});

test('最初の単元にたどれない・遠い・見えない・重なる場合を分けて報告する', () => {
  const journey = (changes) => ({ width: 375, height: 667, shortest: { clicks: 1, explored: 1, top: 500, bottom: 560, visibleAtStart: true, coveredBy: null,
    trail: [{ selector: 'main a', text: '始める' }], ...changes } });
  assert.deepEqual(evaluateJourney(journey({})), []);
  assert.equal(evaluateJourney(journey({ clicks: null, trail: [], explored: 12 }))[0].value, 'たどれません');
  assert.equal(evaluateJourney(journey({ clicks: 3 }))[0].value, '3 操作');
  assert.match(evaluateJourney(journey({ visibleAtStart: false, bottom: 900 }))[0].value, /900px/);
  assert.match(evaluateJourney(journey({ coveredBy: 'AI に質問' }))[0].value, /AI に質問/);
});

test('同じ原因をまとめ、いちばん悪い値とページを残す', () => {
  const failure = (severity) => ({ rule: 'target-size', selector: 'button', value: `${severity}`, limit: '48', detail: '', severity });
  const at = { theme: 'light', scale: 1, state: 'page' };
  const [group, ...rest] = groupFailures([
    { failure: failure(1.1), route: '/', width: 1280, ...at },
    { failure: failure(1.9), route: 'map/', width: 320, ...at },
    { failure: failure(1.2), route: 'map/', width: 320, ...at },
  ]);
  assert.equal(rest.length, 0);
  assert.equal(group.count, 3);
  assert.equal(group.value, '1.9');
  assert.equal(group.worstAt.route, 'map/');
  assert.deepEqual(group.widths, [320, 1280]);
  assert.deepEqual(group.routes, ['/', 'map/']);
});

test('測れなかった値を 0 にせず null にする', () => {
  const summary = summarizeSample(clean({ body: [], texts: null }));
  assert.equal(summary.body.fontPxMin, null);
  assert.equal(summary.body.lineCharsTypical, null);
  assert.equal(summary.contrast, null);
  assert.equal(median([]), null);
  assert.equal(median([3, 1, 2]), 2);
});

// ---------------------------------------------------------------- ブラウザでの測定

test('本文の文字サイズ・実際の行間・1 行の字数を測る', async () => {
  const sample = await inspect(`<main><p style="width:160px">${'あ'.repeat(30)}</p>
    <p style="width:160px">${'あ'.repeat(12)}<code style="font:13px monospace">Code</code>${'あ'.repeat(20)}</p>
    <figure><p>${'図'.repeat(30)}</p></figure></main>`);
  assert.equal(sample.body.length, 2);
  const [plain, withCode] = sample.body;
  assert.equal(plain.fontPx, 16);
  assert.equal(plain.lines, 3);
  near(plain.lineHeight, 1.8, 0.01);
  near(plain.lineChars, 10, 0.2);
  near(withCode.lineHeight, 1.8, 0.06);
  assert.deepEqual(evaluateSample(sample), []);
});

test('つぶれた列の文字を見つけ、普通の短い文字は数えない', async () => {
  const sample = await inspect(`<main><p>${'あ'.repeat(30)}</p><table><tr>
    <td style="width:16px"><div style="width:16px">開発環境を用意</div></td><td>変数</td></tr></table>
    <h2 style="width:90px;font-size:40px">大きな見出し</h2></main>`);
  const [failure, ...rest] = failed(sample, 'narrow-text');
  assert.equal(rest.length, 0);
  assert.match(failure.value, /7 字が 7 行/);
});

test('検索窓は入力欄として測り、画面にない欄は必須項目を満たさない', async () => {
  const sample = await inspect('<input type="search" id="search"><input hidden id="gone">', {
    options: { required: ['#search', '#gone'] },
  });
  assert.deepEqual(sample.required, { '#search': 1, '#gone': 0 });
  assert.equal(sample.fields.length, 1);
  assert.equal(sample.targets.length, 0);
});

test('短い値を意図して縦に並べた図と、列の幅が足りず自動で折れた文字を区別する', async () => {
  const sample = await inspect(`<main>
    <div class="lines" style="white-space:pre-wrap;width:220px">煎茶\n60 秒\n4 点</div>
    <div class="fold" style="white-space:pre-wrap;width:20px">煎茶\n抽出記録\n未採点</div>
    <div class="ordinary" style="width:20px">煎茶\n抽出記録\n未採点</div>
  </main>`);
  assert.deepEqual(failed(sample, 'narrow-text').map(({ selector }) => selector), ['div.fold', 'div.ordinary']);
});

test('押せる範囲は、広げた反応範囲を認め、例外は理由ごとに数える', async () => {
  const sample = await inspect(`<style>.wide{position:relative}.wide::before{content:'';position:absolute;inset:-20px}button{border:0;padding:0}
    .skip{position:fixed;clip:rect(0,0,0,0)}</style><main style="padding:40px">
    <button class="small" style="width:40px;height:40px">小</button><br><br><br>
    <button class="wide" style="width:20px;height:20px">広</button><br><br><br>
    <p>文の途中の<a href="#a">リンク</a>です。</p>
    <p><a class="alone" href="#b">単独のリンク</a></p>
    <label style="display:block;height:50px"><input type="radio">選択肢</label>
    <input type="range"><button style="display:none">非表示</button><a class="skip" href="#c">本文へ</a></main>`,
  { options: { required: ['.small', '.missing'] } });
  assert.deepEqual(failed(sample, 'target-size').map(({ selector }) => selector), ['button.small', 'a.alone']);
  assert.equal(sample.targets.length, 4);
  assert.deepEqual(sample.targetExempt, { 'inline-link': 1, 'native-control': 2 });
  assert.deepEqual(sample.required, { '.small': 1, '.missing': 0 });
  assert.deepEqual(failed(sample, 'target-covered'), []);
});

test('用語集のような長い一覧でも、広いリンクは中央の重なりだけを判定する', async () => {
  const page = await browser.newPage({ viewport: { width: 375, height: 600 } });
  try {
    await page.setContent('<main>' + '<a href="/" style="display:block;height:50px">学ぶ</a>'.repeat(40) + '</main>');
    await page.evaluate(() => {
      const at = document.elementFromPoint.bind(document);
      document.body.dataset.hits = '0';
      document.elementFromPoint = (x, y) => {
        document.body.dataset.hits = String(Number(document.body.dataset.hits) + 1);
        return at(x, y);
      };
    });
    const sample = await page.evaluate(inspectPage);
    assert.equal(sample.targets.length, 40);
    assert.equal(sample.targets.some((target) => target.coveredBy), false);
    assert.equal(await page.evaluate(() => Number(document.body.dataset.hits)), 40);
  } finally { await page.close(); }
});

test('拡張検査は基準ページと用語集、既存の追補、新しい全単元を重複なく測る', () => {
  const selected = workshopPages();
  assert.deepEqual(selected.slice(0, pages.length), pages);
  assert.ok(selected.some(({ route }) => route === 'glossary/'));
  assert.ok(selected.some(({ route }) => route === 'drill/'));
  for (const route of ['associate/', 'professional/', 'expert/']) assert.ok(selected.some((page) => page.route === route), route);
  assert.ok(selected.some(({ route }) => route === 'game-patterns/15-data-locality/'));
  assert.ok(selected.length >= pages.length + 8 + 9 + 70);
  assert.equal(new Set(selected.map(({ route }) => route)).size, selected.length);
});

test('上に重なった部品で押せない操作を見つける', async () => {
  const sample = await inspect(`<main><button style="width:100px;height:50px">下</button></main>
    <button class="float" style="position:fixed;left:0;top:0;width:100px;height:50px">上</button>`);
  const [failure] = failed(sample, 'target-covered');
  assert.match(failure.value, /button\.float/);
});

test('背景の重なりと opacity を合成し、画像の背景・SVG・押せない部品は件数だけ残す', async () => {
  const sample = await inspect(`<main>
    <p class="ok">読める文字</p>
    <p class="pale" style="color:#999">薄い文字</p>
    <div style="background:rgba(0,0,0,.5)"><p class="layered" style="color:#fff">重なり</p></div>
    <div style="opacity:.4"><p class="faded">全体が薄い</p></div>
    <p style="background:linear-gradient(red,blue)">画像の上</p>
    <p style="filter:blur(1px)">効果</p>
    <button disabled>押せない</button>
    <p style="color:oklch(0.2 0 0)">新しい書き方の色</p>
    <svg width="90" height="30"><text y="20">図</text></svg></main>`);
  assert.deepEqual(failed(sample, 'contrast').map(({ selector }) => selector).sort(), ['p.faded', 'p.layered', 'p.pale']);
  assert.deepEqual(sample.textExempt, { 'background-image': 1, effect: 1, disabled: 1, svg: 1 });
  const ratios = Object.fromEntries(evaluateContrast(sample.texts).map(({ selector, ratio }) => [selector, ratio]));
  near(ratios['p.ok'], 21);
  near(ratios['p.pale'], 2.85);
  near(ratios['p.layered'], 3.95, 0.05);
});

test('ページの横はみ出しは元の要素を示し、内側でスクロールする部分は除く', async () => {
  const wide = await inspect('<main><p>本文</p><div class="wide" style="width:500px">広い</div></main>');
  const [failure, ...rest] = failed(wide, 'overflow');
  assert.equal(rest.length, 0);
  assert.equal(failure.selector, 'div.wide');
  assert.match(failure.value, /100px/);
  const inner = await inspect('<main><p>本文</p><div style="overflow:auto"><div style="width:500px">広い</div></div></main>');
  assert.deepEqual(failed(inner, 'overflow'), []);
  const hidden = await inspect('<style>body{overflow-x:hidden}</style><main><p>本文</p><div class="wide" style="width:500px">広い</div></main>');
  assert.equal(failed(hidden, 'overflow').length, 1);
});

test('隠れて読めない文字を見つけ、スクロールで読める文字は除く', async () => {
  const sample = await inspect(`<main>
    <div class="cut" style="width:60px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">とても長い題名です</div>
    <div style="width:60px;overflow:auto;white-space:nowrap">スクロールで読める長い文字</div></main>`);
  assert.deepEqual(failed(sample, 'clipped-text').map(({ selector }) => selector), ['div.cut']);
});

test('最初の画面の選択数と、最も長い見出し・説明を数える', async () => {
  const sample = await inspect(`<header class="header"><a href="#home">題名</a></header><main><h1>見出しです</h1>
    <div>${'説'.repeat(40)}</div><a href="#1">一</a><br><a href="#2">二</a>
    <div style="height:900px"></div><h2>もっと長い見出しです</h2><p>${'長'.repeat(200)}</p><a href="#3">三</a></main>`);
  assert.equal(sample.firstView.mainChoices, 2);
  assert.equal(sample.firstView.aroundChoices, 1);
  assert.equal(sample.firstView.longestHeading.characters, 5);
  assert.equal(sample.firstView.longestDescription.characters, 40);
  assert.equal(sample.longest.heading.characters, 10);
  assert.equal(sample.longest.description.characters, 200);
});

test('主導線のリンクに重なる部品を見つける', async () => {
  const page = await browser.newPage({ viewport: { width: 320, height: 400 } });
  try {
    await page.setContent(`<main><a href="#x" style="display:block;width:200px;height:48px">始める</a>
      <a href="#y" style="display:block;margin-top:80px;width:200px;height:48px">次へ</a><a href="#z" hidden>隠れている</a></main>
      <button style="position:fixed;left:150px;top:0;width:100px;height:60px">AI に質問</button>`);
    const links = await page.evaluate(collectLinks);
    assert.deepEqual(links.map(({ text, coveredBy }) => [text, coveredBy]), [['始める', 'AI に質問'], ['次へ', null]]);
  } finally {
    await page.close();
  }
});

// ---------------------------------------------------------------- 報告

const measurements = (sample, errors = []) => ({
  version: '1', errors, samples: [{ route: '', state: 'page', sample }],
  journeys: [{ width: 375, height: 667, shortest: { clicks: null, explored: 3, trail: [] }, firstChoice: { clicks: null, trail: [] } }],
});

test('報告は代理指標であることを明記し、たどれない導線に数値を作らない', () => {
  const report = buildReport(measurements(clean()), { source: 'dist', measuredAt: '2026-01-01T00:00:00Z' });
  assert.match(report.notice, /代理指標/);
  assert.equal(report.overview.firstLesson[0].shortestClicks, null);
  assert.equal(report.failures[0].rule, 'first-lesson');
  assert.match(formatReport(report), /たどれず/);
  assert.equal(JSON.parse(JSON.stringify(report)).result.passed, false);
});

test('--observe は基準外だけを許し、計測の失敗は許さない', () => {
  const good = { failures: [], result: { errors: [] } };
  const bad = { failures: [{}], result: { errors: [] } };
  const broken = { failures: [], result: { errors: ['ページがない'] } };
  assert.equal(exitCode(good), 0);
  assert.equal(exitCode(bad), 1);
  assert.equal(exitCode(bad, { observe: true }), 0);
  assert.equal(exitCode(broken), 1);
  assert.equal(exitCode(broken, { observe: true }), 1);
});

test('全体検査は地図の部品のみを除き、既知のページに必要な操作を引き続き点検する', () => {
  const selected = selectSitePages(['', 'map-content/', 'course/week0/', '404.html', 'database/01-keys/']);
  assert.deepEqual(selected.map(({ route }) => route), ['', 'course/week0/', '404.html', 'database/01-keys/']);
  assert.ok(selected.at(-1).targets.includes('[data-action="grade"]'));
  assert.equal(selected[0].label, 'トップ');
});

test('代表ページと見る条件が減っていない', () => {
  assert.ok(pages.length >= 6 && pages.length <= 10);
  assert.ok(pages.some(({ route }) => route === 'unity-associate/'), 'Unity 版コースの入口も見る');
  assert.ok(pages.every(({ targets }) => targets.length));
  assert.ok(pages.filter(({ body }) => body).length >= 4);
  assert.deepEqual([...new Set(variants.map(({ width }) => width))], [320, 375, 768, 1280]);
  for (const key of [({ theme }) => theme === 'dark', ({ scale }) => scale === 2]) assert.ok(variants.filter(key).length >= 2);
});

test('--page: 道筋をそろえ、トップは空にし、測らない部品や空の指定はエラーにする', () => {
  assert.equal(normalizeRoute('/'), '');
  assert.equal(normalizeRoute(''), '');
  assert.equal(normalizeRoute('reference/errors'), 'reference/errors/');
  assert.equal(normalizeRoute('/reference/errors//'), 'reference/errors/');
  assert.deepEqual(selectPages(['/']).map(({ route }) => route), ['']);
  // 拡張検査と同じ測る部品を使う
  assert.deepEqual(selectPages(['reference/errors']), workshopPages().filter(({ route }) => route === 'reference/errors/'));
  assert.deepEqual(selectPages(['glossary', '/glossary/']).map(({ route }) => route), ['glossary/']);
  assert.throws(() => selectPages(['map-content/']), /測らない部品/);
  assert.throws(() => selectPages(['']), /空の道筋/);
  assert.throws(() => selectPages(['  ']), /空の道筋/);
  assert.throws(() => selectPages(['/map-content']), /測らない部品/);
});
