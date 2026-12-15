import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { pathGroups, paths } from '../src/lib/paths.mjs';
import { workshopLessons } from '../src/data/workshops.mjs';
import { concepts } from '../src/data/concepts.mjs';
import { startStaticServer } from './static-server.mjs';

const first = 'get-started/01-what-is-csharp/';
const sizes = [
  [320, 640, 'light'], [375, 667, 'light'], [768, 1024, 'light'], [1280, 800, 'light'],
  [375, 667, 'dark'], [1280, 800, 'dark'], [375, 667, 'light', 2], [1280, 800, 'light', 2],
];
let passed = 0;

async function check(label, fn) {
  await fn();
  console.log(`成功 ${label}`);
  passed++;
}

async function checkWidth(page) {
  const { clientWidth, scrollWidth } = await page.locator('html').evaluate((html) => ({
    clientWidth: html.clientWidth, scrollWidth: html.scrollWidth,
  }));
  assert.ok(scrollWidth <= clientWidth + 1, `${page.url()} はみ出し ${scrollWidth} > ${clientWidth}`);
}

async function targets(locator) {
  const boxes = await locator.evaluateAll((items) => items.filter((item) => item.getClientRects().length).map((item) => {
    const { width, height } = item.getBoundingClientRect();
    return { text: (item.textContent || item.tagName).trim().slice(0, 30), width, height };
  }));
  assert.ok(boxes.length, '測定できる操作部品がありません');
  for (const box of boxes) assert.ok(box.width >= 48 && box.height >= 48, JSON.stringify(box));
}

async function visit(page, site, route = '') {
  const response = await page.goto(site.url + route);
  assert.equal(response?.status(), 200, route);
  await page.evaluate(() => document.fonts.ready);
  await checkWidth(page);
}

async function chooseAfterPractice(page, site) {
  const units = workshopLessons.map(({ page }) => page).filter((id) => id.startsWith('database/'));
  assert.equal(units.length, 7);
  await visit(page, site);
  await page.evaluate((ids) => {
    localStorage.setItem('cslearn:v1', JSON.stringify({ modules: Object.fromEntries(ids.map((id) => [id, true])) }));
    localStorage.setItem('cslearn:last', ids.at(-1));
  }, units.slice(0, -1));
  await page.reload();
  const action = page.locator('[data-resume]');
  await action.filter({ hasText: '続きから' }).waitFor();
  assert.ok((await action.getAttribute('href')).endsWith('/' + units.at(-1) + '/'));
  await page.evaluate((id) => {
    const progress = JSON.parse(localStorage.getItem('cslearn:v1'));
    progress.modules[id] = true;
    localStorage.setItem('cslearn:v1', JSON.stringify(progress));
    localStorage.setItem('cslearn:last', id);
  }, units.at(-1));
  await page.reload();
  await action.filter({ hasText: '次のテーマを選ぶ' }).waitFor();
  await page.locator('[data-path-choice="games"]').click();
  await action.focus();
  await page.keyboard.press('Enter');
  await page.locator('#paths-applied:visible').waitFor();
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-path-choice')), 'applied');
  await checkWidth(page);
}

async function checkReferences(page, site) {
  await visit(page, site);
  const problems = await page.evaluate(async (paths) => {
    const failures = [];
    for (const path of paths) {
      const result = await fetch(new URL(path + '/', location.href));
      const doc = new DOMParser().parseFromString(await result.text(), 'text/html');
      const sources = doc.querySelectorAll('section[aria-labelledby="official-documentation"] a');
      const seen = new Set();
      if (!result.ok || !sources.length) failures.push(path + ' に参考資料がありません');
      for (const link of sources) {
        const url = link.getAttribute('href');
        if (!link.firstChild?.textContent?.trim() || !url?.startsWith('https://') || seen.has(url)) {
          failures.push(path + ' の参考資料を確認 ' + url);
        }
        seen.add(url);
      }
    }
    return failures;
  }, workshopLessons.map(({ page }) => page));
  assert.deepEqual(problems, []);
}

async function chooseTheme(page, site, theme) {
  await visit(page, site);
  const select = page.locator('.header starlight-theme-select select:visible');
  await targets(select);
  const other = theme === 'light' ? 'dark' : 'light';
  await select.selectOption(other);
  assert.equal(await page.locator('html').getAttribute('data-theme'), other);
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'), other);
  await select.selectOption(theme);
  assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
  await checkWidth(page);
}

async function usePaths(page, site) {
  await visit(page, site);
  await page.locator('[data-path-choices]').waitFor();
  const active = page.locator('[data-path-group]:visible');
  const selected = page.locator('[data-path-choice][aria-pressed="true"]');
  assert.equal(await active.getAttribute('data-path-group'), 'basics');
  assert.equal(await page.locator('[data-path-choice]').count(), pathGroups.length);
  await targets(page.locator('[data-path-choice]'));
  for (const { id, slugs } of pathGroups) {
    const choice = page.locator(`[data-path-choice="${id}"]`);
    await choice.focus();
    await page.keyboard.press('Enter');
    assert.equal(await selected.getAttribute('data-path-choice'), id);
    assert.equal(await active.getAttribute('id'), await choice.getAttribute('aria-controls'));
    assert.equal(new URL(page.url()).hash, `#paths-${id}`);
    assert.deepEqual(await active.locator('a.path-link').evaluateAll((links) =>
      links.map((link) => link.pathname.split('/').at(-2))), slugs);
    assert.equal(await page.locator('[data-path-order]').isVisible(), id === 'basics');
    await targets(active.locator('a.path-link'));
    await checkWidth(page);
  }
  await page.reload();
  assert.equal(await active.getAttribute('data-path-group'), 'games');
  await page.evaluate(() => new Promise((resolve) => {
    window.addEventListener('hashchange', () => resolve(true), { once: true });
    location.hash = '_top';
  }));
  assert.equal(await active.getAttribute('data-path-group'), 'games', '別の見出しへ移動しても目的を保つ');
  await page.locator('[data-resume]').click();
  await page.waitForURL(site.url + first);
}

async function useLesson(page, width, height, scale) {
  const panel = page.locator('learn-code[data-intro]');
  const run = panel.locator('[data-action="run"]');
  await run.waitFor();
  assert.equal(await panel.locator('[data-action="run"]').count(), 1);
  assert.equal(await page.locator('.module-overview[open]').count(), 0);
  const layout = await run.evaluate((button) => {
    const rect = button.getBoundingClientRect();
    const complete = document.querySelector('[data-complete-module]');
    const quiz = document.querySelector('learn-quiz');
    return { top: rect.top, bottom: rect.bottom, below: !!(quiz.compareDocumentPosition(complete) & Node.DOCUMENT_POSITION_FOLLOWING) };
  });
  assert.ok(layout.below, '完了は知識チェックの後');
  if (width === 375 && scale === 1) assert.ok(layout.top >= 0 && layout.bottom <= height,
    `最初の実行ボタンが1画面に収まりません ${JSON.stringify(layout)}`);
  await panel.scrollIntoViewIfNeeded();
  const line = panel.locator('.cm-line').first();
  await line.waitFor();
  const editor = await line.evaluate((el) => {
    const scroller = el.closest('.cm-scroller');
    return {
      font: parseFloat(getComputedStyle(el).fontSize),
      overflow: scroller.scrollWidth - scroller.clientWidth,
      tokenLines: [...el.querySelectorAll('.tok-variableName, .tok-string')].map((token) =>
        Math.round(token.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight))),
    };
  });
  assert.ok(editor.font >= 16 * scale, 'コードの文字も本文に合わせて拡大する');
  assert.ok(editor.overflow <= 1, '最初の例は横スクロールなしで読める');
  if (width === 375) assert.deepEqual(editor.tokenLines, [1, 1, 1], '語の途中で折り返さない');
  if (scale === 1) {
    assert.equal(await line.locator('.tok-string').evaluate((s) => s.getClientRects().length), 1, '文字列は途中で折り返さない');
    if (width >= 375) assert.ok(await line.evaluate((el) => el.offsetHeight <= parseFloat(getComputedStyle(el).lineHeight) + 1),
      '最初の例は1行で読める');
  }
  await page.evaluate(() => scrollTo(0, 0));
  await targets(panel.locator('button[data-action]'));
  await page.locator('.module-overview summary').click();
  assert.equal(await page.locator('.module-overview li:visible').count() >= 3, true);
  await page.locator('.module-overview summary').click();
  await checkWidth(page);
}

async function search(page, site) {
  await visit(page, site, 'map/');
  const map = page.locator('[data-map-search]');
  const input = map.locator('input');
  const all = await page.locator('.map-place:visible').count();
  assert.ok(all);
  await input.fill('ＳＱＬ');
  const found = page.locator('.map-place:visible');
  assert.ok(await found.count() > 0 && await found.count() < all);
  assert.ok(await page.locator('#map-database:visible').count());
  await targets(found);
  for (const [query, lesson] of [['ＢＦＳ', 'algorithms/11-routes'], ['クォータニオン', 'geometry/05-rotation'],
    ['alpha-beta', 'algorithms/12-minimax'], ['LEFT JOIN', 'database/03-join']]) {
    await input.fill(query);
    assert.ok(await page.locator(`.map-place[data-map-pages="${lesson}"]`).isVisible(), query);
  }
  for (const [query, destination] of [['foreach', 'control-flow/04-arrays'], ['while', 'control-flow/03-loops'],
    ['条件分岐', 'control-flow/01-if'], ['辞書', 'control-flow/05-collections'], ['再帰', 'control-flow/06-methods'],
    ['ＥＣＳ', 'game-patterns/15-data-locality'], ['タイルマップ', 'unity-studio/01-import']]) {
    await input.fill(query);
    assert.ok(await page.locator(`.map-place[href$="/${destination}/"]:visible`).count(), query);
  }
  await input.fill('光と影');
  assert.ok(await found.count() > 0, '検索欄の入力例で見つかる');
  await input.fill('一致しない検索語314159');
  assert.equal(await found.count(), 0);
  assert.match(await map.locator('[role="status"]').innerText(), /ありません/);
  await map.locator('button').click();
  assert.equal(await found.count(), all);
  assert.ok(await input.evaluate((el) => document.activeElement === el));
  await input.fill('ＳＱＬ');
  await page.evaluate(() => { location.hash = 'map-geometry'; });
  await page.locator('#map-geometry').waitFor();
  assert.equal(await input.inputValue(), '');
  await checkWidth(page);

  await visit(page, site, 'glossary/');
  const filter = page.locator('[data-glossary-filter]');
  for (const [query, id] of [['Ｄｉｊｋｓｔｒａ', 'algorithms-routes'], ['メモ化', 'algorithms-reuse'],
    ['Quaternion', 'geometry-rotation'], ['ＶＲＣｈａｔ', 'shared-worlds-owner'],
    ['EntityQuery', 'ecs-selection'], ['Tilemap', 'tile-spacing'],
    ['アセットバンドル', 'bundle-dependency'], ['PlayerPrefs', 'player-preferences'], ['XR Origin', 'xr-origin']]) {
    await filter.fill(query);
    assert.ok(await page.locator('#' + id).isVisible(), query);
  }
  await filter.fill('べくとる');
  const term = page.locator('#geometry-vectors');
  assert.equal(await term.isVisible(), true);
  assert.equal(await page.locator('[data-glossary-intro]').isVisible(), false);
  await targets(page.locator('.glossary-controls :is(input, button)'));
  await filter.fill('ベクトル 変位');
  assert.equal(await term.isVisible(), true);
  await filter.fill('一致しない検索語314159');
  assert.equal(await page.locator('[data-glossary-entry]:not([hidden])').count(), 0);
  assert.match(await page.locator('[data-glossary-count]').innerText(), /ありません/);
  await page.locator('[data-glossary-clear]').click();
  assert.equal(await page.locator('[data-glossary-entry]:not([hidden])').count(), concepts.length);
  assert.ok(await filter.evaluate((el) => el === document.activeElement));
  await filter.fill('べくとる');
  await term.locator('[data-glossary-page="geometry/01-vectors"]').click();
  await page.waitForURL((url) => url.pathname.endsWith('/geometry/01-vectors/') && !!url.hash);
  assert.ok(await page.evaluate(() => !!document.getElementById(decodeURIComponent(location.hash.slice(1)))));
  await checkWidth(page);
}

async function useKeywords(page, site) {
  await visit(page, site, 'reference/keywords/');
  const finder = page.locator('[data-keyword-finder]');
  const input = finder.locator('input');
  const results = finder.locator('li a');
  const anchors = await page.locator('td > a[id^="kw-"]').evaluateAll((links) => links.map((link) => link.id));
  assert.ok(anchors.length >= 121);
  assert.equal(new Set(anchors).size, anchors.length);
  for (const [query, ids] of [['ループ', ['do', 'for', 'foreach', 'while']], ['クラス', ['class']],
    ['もし', ['if']], ['非同期', ['async', 'await']]]) {
    await input.fill(query);
    assert.deepEqual(await finder.locator('li a[href^="#kw-"]').evaluateAll((links) =>
      links.map((link) => link.hash.slice(4)).sort()), ids, query);
  }
  await input.fill('アタイヲカエス');
  assert.equal(await results.first().getAttribute('href'), '#kw-return');
  await input.fill('＠ＡＷＡＩＴ');
  assert.equal(await results.first().getAttribute('href'), '#kw-await');
  await targets(results);
  const hit = finder.locator('li').first();
  assert.match(await hit.locator('.example').innerText(), /await Task\.Delay/);
  const learn = hit.locator('a.lesson');
  assert.match(await learn.getAttribute('href'), /\/async-and-resources\/02-async-await\/$/);
  assert.ok(await hit.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
  await input.fill('using');
  assert.equal(await hit.locator('a.lesson').count(), 2);
  assert.match(await hit.locator('a.lesson').last().getAttribute('href'), /\/oop\/09-namespaces\/$/);
  await input.fill('＠ＡＷＡＩＴ');
  assert.equal(await hit.locator('a.lesson').count(), 1);
  await results.first().click();
  await page.waitForURL('**/#kw-await');
  const row = page.locator('tr:has(#kw-await)');
  assert.match(await row.innerText(), /await Task\.Delay/);
  assert.equal(await row.locator('a[href]').count(), 1);
  await finder.locator('button').click();
  assert.equal(await results.count(), 0);
  await input.fill('この語は登録されていない314159');
  assert.match(await finder.locator('[role="status"]').innerText(), /見つかりません/);
  await input.fill('ＴＲＹ');
  await finder.locator('li a.lesson').first().click();
  await page.waitForLoadState('load');
  assert.doesNotMatch(page.url(), /reference\/keywords\//);
  await checkWidth(page);
}

async function editAndRun(page, site) {
  await visit(page, site, first);
  const panel = page.locator('learn-code[data-intro]');
  const run = panel.locator('[data-action="run"]');
  const editor = panel.locator('.cm-content');
  await editor.waitFor();
  const initial = await editor.innerText();
  assert.equal(initial.trim(), 'Console.WriteLine("Hello, C#!");');
  await run.click();
  const output = panel.locator('[data-output] pre');
  await output.waitFor({ timeout: 120_000 });
  assert.equal((await output.innerText()).trim(), 'Hello, C#!');
  assert.ok(await output.evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight + 1));
  await editor.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText('Console.WriteLine("おはよう");');
  await run.click();
  await output.filter({ hasText: 'おはよう' }).waitFor();
  await panel.locator('[data-action="reset"]').click();
  assert.equal(await editor.innerText(), initial);
  await visit(page, site, 'geometry/04-transform/');
  const exercise = page.locator('learn-code[data-exercise-id="geometry-04-ex2"]');
  await exercise.scrollIntoViewIfNeeded();
  const source = (await readFile(new URL('../code/geometry/04-transform/ex2.starter.cs', import.meta.url), 'utf8'))
    .replace('double x = dx, y = dy;', 'double x = dy / scale, y = -dx / scale;');
  const field = exercise.locator('.cm-content');
  await field.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText(source);
  await exercise.locator('[data-action="grade"]').click();
  const status = exercise.locator('[data-status]');
  await status.filter({ hasText: /正解|失敗/ }).waitFor({ timeout: 120_000 });
  assert.match(await status.innerText(), /^✓ 正解/);
  assert.equal((await exercise.locator('[data-output] pre').innerText()).trim(), '(0, 0)\n(2, 1)\n(1, -1)');
  await checkWidth(page);
}


// A final value alone can hide a boundary or a missing branch. Submit a plausible
// wrong solution before each correct one through the same editor learners use.
async function gradeAlternatives(page, site) {
  const trials = [
    ['shared-worlds/03-events', 'ex1', (code) => code.replace('i >= join', 'i > join')],
    ['shared-worlds/04-owner', 'ex2', (code) => code.replace('if (leaving == owner)', '')],
    ['shared-worlds/06-room', 'ex1', (code) => code.replace(/if \(version == 2\)[\s\S]*?(?=Console\.WriteLine)/,
      'view = east;\n    method = "全体";\n    ')],
    ['algorithms/12-minimax', 'ex2', (code) => code.replace('if (b > best)', 'if (b >= best)')],
    ['unity-studio/04-animation', 'ex1', (code) => code.replace('if (arrow.From != now) continue;', '')],
    ['unity-studio/04-animation', 'ex2', (code) => code.replace('if (source != "None") order.AddRange(any);', 'order.AddRange(any);')],
    ['unity-studio/05-navigation', 'ex2', (code) => code.replace('stuck = progress < 10 ? stuck + 1 : 0;', 'if (progress < 10) stuck++;')],
  ];
  for (const [stem, name, mutate] of trials) {
    const [group, slug] = stem.split('/');
    await visit(page, site, stem + '/');
    const id = `${group}-${slug.slice(0, 2)}-${name}`;
    const exercise = page.locator(`learn-code[data-exercise-id="${id}"]`);
    await exercise.scrollIntoViewIfNeeded();
    const correct = await readFile(new URL(`../code/${stem}/${name}.cs`, import.meta.url), 'utf8');
    const wrong = mutate(correct);
    assert.notEqual(wrong, correct, id);
    for (const [source, expected] of [[wrong, '✕ 不正解'], [correct, '✓ 正解']]) {
      const field = exercise.locator('.cm-content');
      await field.click();
      await page.keyboard.press('ControlOrMeta+a');
      await page.keyboard.insertText(source);
      await exercise.locator('[data-action="grade"]').click();
      const status = exercise.locator('[data-status]');
      await status.filter({ hasText: /正解|失敗/ }).waitFor({ timeout: 120_000 });
      assert.equal(await status.innerText(), expected, id);
      assert.equal(await exercise.locator('[data-exercise-complete]').isVisible(), source === correct);
    }
    await checkWidth(page);
  }
}

async function useDiagram(page, site) {
  await visit(page, site, 'algorithms/05-reuse/');
  const board = page.locator('algo-first-figure[data-kind="routes"]');
  await board.scrollIntoViewIfNeeded();
  const cells = board.locator('.viz-stage button[aria-pressed]');
  await cells.first().waitFor();
  await targets(cells);
  const cell = cells.nth(4);
  const initial = await cell.getAttribute('aria-pressed');
  const intersection = await cell.elementHandle();
  await cell.focus();
  for (const key of ['Space', 'Enter']) {
    await page.keyboard.press(key);
    assert.ok(await intersection.evaluate((el) => el.isConnected && el === document.activeElement), '工事の切り替え中も同じ交差点に留まる');
    assert.equal(await cell.getAttribute('aria-pressed'), key === 'Space' ? String(initial !== 'true') : initial);
  }
  await checkWidth(page);
}

async function inspectScreenshot(page, site) {
  await visit(page, site, 'unity/movement/02-physics/');
  const trigger = page.locator('button[data-screenshot-open]').filter({ has: page.locator('img[alt^="Player の Rigidbody"]') }).first();
  const image = trigger.locator('img');
  await trigger.scrollIntoViewIfNeeded();
  const dialog = page.locator('[data-screenshot-dialog]');
  const view = dialog.locator('[data-screenshot-viewport]');
  // Some engines reject decode() before the lazy image request has started.
  const decodedWidth = async (picture) => {
    await page.waitForFunction((img) => img.complete && img.naturalWidth > 0, await picture.elementHandle());
    return picture.evaluate(async (img) => { await img.decode(); return img.naturalWidth; });
  };
  const fullSize = await decodedWidth(image);
  await trigger.press('Enter');
  await dialog.waitFor();
  await targets(dialog.locator('button'));
  const metrics = () => view.evaluate((element) => {
    const picture = element.querySelector('img').getBoundingClientRect();
    return [picture.width, picture.height, element.clientWidth, element.clientHeight];
  });
  assert.equal((await metrics())[0], fullSize);
  await dialog.getByRole('button', { name: '2倍', exact: true }).click();
  const [width, , area, height] = await metrics();
  assert.equal(width, 2 * fullSize);
  assert.ok(height > 100 && area > 200, '画像を動かせる面積');
  await view.focus();
  await page.keyboard.press('ArrowDown');
  await page.waitForFunction(() => document.querySelector('[data-screenshot-viewport]').scrollTop > 0);
  await view.evaluate((el) => el.scrollTo(0, el.scrollHeight - el.clientHeight));
  await dialog.getByRole('button', { name: '実寸', exact: true }).click();
  assert.ok(await view.evaluate((el) => el.scrollTop + el.clientHeight >= el.scrollHeight - 1), '下端の設定を見失わない');
  await dialog.getByRole('button', { name: '全体', exact: true }).click();
  const [fitWidth, fitHeight, boxWidth, boxHeight] = await metrics();
  assert.ok(fitWidth <= boxWidth + 1 && fitHeight <= boxHeight + 1, '全体が枠に収まる');
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.ok(await trigger.evaluate((el) => el === document.activeElement));
  await trigger.click();
  await dialog.waitFor();
  assert.equal((await metrics())[0], fullSize);
  await dialog.getByRole('button', { name: '閉じる' }).click();
  await checkWidth(page);

  await visit(page, site, 'unity/basics/04-measuring-performance/');
  const strip = page.locator('button[data-screenshot-open]').filter({ has: page.locator('img[alt^="Frame Debugger の左上"]') });
  // 画面外の loading="lazy" は、見える所へ来るまで読み込まれない。
  await strip.scrollIntoViewIfNeeded();
  await targets(strip);
  await decodedWidth(strip.locator('img'));
  const bounds = await strip.evaluate((button) => {
    const img = button.querySelector('img');
    const picture = img.getBoundingClientRect(), hint = button.querySelector('.screenshot-hint').getBoundingClientRect();
    return { bottom: picture.bottom, top: hint.top, ratio: picture.width / picture.height, natural: img.naturalWidth / img.naturalHeight };
  });
  assert.ok(bounds.top >= bounds.bottom - 1, '拡大の案内が画像を隠さない');
  assert.ok(Math.abs(bounds.ratio / bounds.natural - 1) < .02, '画像の縦横比を保つ');
  await strip.press('Space');
  await dialog.waitFor();
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.ok(await strip.evaluate((el) => el === document.activeElement));
  await checkWidth(page);
}

async function checkStudio(page, site, scale) {
  const lessons = workshopLessons.filter(({ page }) => page.startsWith('unity-studio/'));
  assert.ok(lessons.length);
  for (const lesson of lessons) {
    await visit(page, site, lesson.page + '/');
    const figures = page.locator('[data-studio-lab]');
    await figures.first().locator('form').waitFor({ state: 'visible' });
    await page.waitForFunction(() => !document.querySelector('.studio-lab form[hidden]'));
    const issues = await figures.evaluateAll((labs, font) => {
      const problems = [];
      for (const lab of labs) {
        const items = [...lab.querySelectorAll('input, button')];
        const position = (item) => {
          const r = item.getBoundingClientRect(), origin = lab.getBoundingClientRect();
          return [r.left - origin.left, r.top - origin.top];
        };
        const initial = items.map(position);
        const check = () => items.forEach((item, i) => {
          const [x, y] = position(item);
          if (Math.abs(x - initial[i][0]) > 1 || Math.abs(y - initial[i][1]) > 1) {
            problems.push(lab.dataset.studioLab + ' 操作の途中で位置が変わった');
          }
        });
        for (const text of lab.querySelectorAll('legend, label, .lab-result, figcaption')) {
          if (parseFloat(getComputedStyle(text).fontSize) < font) problems.push(lab.dataset.studioLab + ' 拡大不足');
        }
        for (const item of items) {
          if (item.type === 'radio') {
            item.click();
            check();
          } else if (item.type === 'range') {
            for (const value of [item.min, item.max]) {
              item.value = value;
              item.dispatchEvent(new Event('input', { bubbles: true }));
              check();
            }
          }
        }
      }
      return [...new Set(problems)];
    }, 14 * scale);
    assert.deepEqual(issues, [], lesson.page);
    await checkWidth(page);
  }
  await visit(page, site, 'game-patterns/15-data-locality/');
  const query = page.locator('[data-concept-diagram]').filter({ hasText: 'B は対象外' }).locator('.diagram-viewport');
  assert.ok(await query.evaluate((el) => el.scrollWidth <= el.clientWidth + 1), 'ECS の対象を横移動なしで比べる');
}

async function checkXrOrigins(page, site) {
  await visit(page, site, 'simulation/03-frames/');
  const diagram = page.locator('[data-simulation="origin"]');
  await diagram.locator('input').waitFor();
  const clipped = await diagram.evaluate((figure) => {
    const svg = figure.querySelector('svg');
    const [left, reset] = figure.querySelectorAll('button');
    const errors = [];
    for (let offset = 40; offset >= -40; offset -= 10) {
      const label = svg.getAttribute('aria-label');
      if (!label.includes(`原点は ${300 - offset}、頭は 300 cm`)) errors.push(label);
      const bounds = svg.viewBox.baseVal;
      for (const text of svg.querySelectorAll('text')) {
        const b = text.getBBox();
        if (b.x < 0 || b.y < 0 || b.x + b.width > bounds.width || b.y + b.height > bounds.height) {
          errors.push(text.textContent);
        }
      }
      left.click();
    }
    reset.click();
    return [...new Set(errors)];
  });
  assert.deepEqual(clipped, [], 'VR の図で頭を正面に合わせ、上下の目盛りを枠内に収める');
  assert.equal(await diagram.locator('input').inputValue(), '40');
}

async function readDigits(page, site) {
  await visit(page, site, 'systems/01-bits/');
  const counter = page.locator('.viz-player').filter({ hasText: '入場者を数えるカウンター' }).first();
  await page.locator('[data-viz-slot]').first().scrollIntoViewIfNeeded();
  const stage = counter.locator('.viz-stage');
  await stage.waitFor();
  for (let step = 1; step <= 3; step++) {
    const cells = stage.locator('.diagram-row').first().locator('.diagram-value');
    assert.equal((await cells.allTextContents()).join(''), ['9998', '9999', '0000'][step - 1]);
    assert.ok(await stage.evaluate((el) => el.scrollWidth <= el.clientWidth + 1), '4 桁とも横移動なしで読める');
    if (step < 3) await counter.getByRole('button', { name: '次の段階へ' }).click();
  }
}

// A jump back to the lesson can deliver both visibility changes together.
// Reuse the real offscreen and onscreen records in a single callback.
async function checkEditorJump(browser, site) {
  const page = await browser.newPage({ viewport: { width: 375, height: 900 }, reducedMotion: 'reduce' });
  try {
    await page.addInitScript(() => {
      window.IntersectionObserver = class extends IntersectionObserver {
        constructor(callback, options) {
          let outside;
          super((records, observer) => {
            const last = records.at(-1);
            if (!last?.target.matches('learn-code [data-source]')) return callback(records, observer);
            if (!last.isIntersecting) {
              outside = last;
              last.target.dataset.outside = '';
            } else {
              callback(outside ? [outside, last] : records, observer);
            }
          }, options);
        }
      };
    });
    await visit(page, site, 'web-apps/08-release/');
    const panel = page.locator('learn-code').nth(1);
    await panel.locator('[data-source][data-outside]').waitFor();
    await panel.scrollIntoViewIfNeeded();
    await panel.locator('.cm-content').waitFor({ timeout: 10_000 });
  } finally {
    await page.close();
  }
}

async function main() {
  const site = await startStaticServer();
  const browser = await chromium.launch();
  try {
    await check('別のページから戻ると画面内のコード欄を編集できる', () => checkEditorJump(browser, site));
    for (const [width, height, colorScheme, scale = 1] of sizes) {
      const name = `${width}px ${colorScheme} ×${scale}`;
      const page = await browser.newPage({ viewport: { width, height }, colorScheme, hasTouch: width < 1000, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.addInitScript((theme) => {
        if (!localStorage.getItem('starlight-theme')) localStorage.setItem('starlight-theme', theme);
      }, colorScheme);
      if (scale !== 1) {
        const session = await page.context().newCDPSession(page);
        await session.send('Page.setFontSizes', { fontSizes: { standard: 16 * scale, fixed: 13 * scale } });
      }
      try {
        await check(`${name} トップの配色を切り替えて再読込`, () => chooseTheme(page, site, colorScheme));
        await check(`${name} 目的を切り替えて再読込`, () => usePaths(page, site));
        await check(`${name} 最初の実行と学習目標`, () => useLesson(page, width, height, scale));
        await check(`${name} 地図と用語から学ぶページに移動`, () => search(page, site));
        await check(`${name} キーワードの表記ゆれと該当行`, () => useKeywords(page, site));
        await check(`${name} 道順の図をキーボードだけで操作`, () => useDiagram(page, site));
        if (width === 320 || (width === 375 && scale === 2)) {
          await check(`${name} Unity の操作図で選択肢とつまみを動かさずに切り替え`, () => checkStudio(page, site, scale));
          await check(`${name} VR の原点と目盛りを両端まで確かめる`, () => checkXrOrigins(page, site));
        }
        if (width <= 375 && colorScheme === 'light') {
          if (scale === 1) await check(`${name} 桁上がりを4桁まとめて表示`, () => readDigits(page, site));
          await check(`${name} Unity の操作画面を拡大して本文に戻る`, () => inspectScreenshot(page, site));
        }
        if (width === 375 && colorScheme === 'light' && scale === 1) {
          await check('SQL の途中は次の単元へ、全回を終えたら次のテーマを選ぶ', () => chooseAfterPractice(page, site));
          await check(`実習${workshopLessons.length}回すべてに重複のない参考資料がある`, () => checkReferences(page, site));
          await check('1行を実行・編集・復元し、座標変換の式をブラウザで採点', () => editAndRun(page, site));
          await check('共同展示、ミニマックス、Unity の7問で境界や分岐の誤りを見分け、解き直せる', () => gradeAlternatives(page, site));
        }
        assert.deepEqual(errors, []);
      } finally {
        await page.close();
      }
    }
    await check('JavaScript なしでも全パスと索引のリンクがある', async () => {
      const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 375, height: 667 } });
      await visit(page, site);
      assert.equal(await page.locator('[data-path-choice]:visible').count(), 0);
      assert.equal(await page.locator('[data-path-map] .path-link:visible').count(), paths.length);
      await visit(page, site, 'reference/keywords/');
      await page.locator('#keyword-index summary').click();
      await page.locator('#keyword-index a[href="#kw-await"]').first().click();
      await page.waitForURL('**/#kw-await');
      await page.close();
    });
    console.log(`学習の操作 ${passed} 件成功`);
  } finally {
    await browser.close();
    await site.close();
  }
}

main().catch((error) => {
  console.error(`学習の操作でエラー（${passed} 件成功後）`, error);
  process.exitCode = 1;
});
