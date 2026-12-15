// Browser checks for the independent practice course. Everything, including the
// simulated local dates, lives in disposable browser contexts.
import assert from 'node:assert/strict';
import { chromium, firefox, webkit } from 'playwright';
import { placementIndex, placementStages, stages } from '../src/data/drill/index.mjs';
import { beginSheet, blankBook, solve } from '../src/lib/drill-model.mjs';
import { evaluateSample, inspectPage } from './readability-model.mjs';
import { variants } from './verify-readability.mjs';
import { startStaticServer } from './static-server.mjs';

const key = 'cslearn:drill:v1';
const remote = process.argv.includes('--pages');
const site = remote ? { url: 'https://gazelle221b.github.io/csharp-learn-ja/' } : await startStaticServer();
const engines = process.argv.includes('--all-browsers') ? [chromium, firefox, webkit] : [chromium];
const work = '[data-workbench]';
const btn = (page, name) => page.locator('[data-drill]').getByRole('button', { name, exact: true });
const view = (page, name) => page.locator(`${work}[data-view="${name}"]`).waitFor();
const stored = (page) => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? 'null'), key);
const save = (page, book) => page.evaluate(([k, b]) => localStorage.setItem(k, JSON.stringify(b)), [key, book]);
const click = (page, selector) => page.locator(selector).click();
let passed = 0;

async function check(label, fn) {
  try { await fn(); }
  catch (error) { console.error(`失敗 ${label}`); throw error; }
  console.log(`成功 ${label}`);
  passed++;
}

async function visit(page, route = 'drill/') {
  const r = await page.goto(site.url + route);
  assert.equal(r?.status(), 200);
  await page.evaluate(() => document.fonts.ready);
  if (route) await view(page, 'home');
}
async function typeAnswer(page, q, reply = q.answer) {
  if (q.choices) await page.getByLabel(reply, { exact: true }).check();
  else await page.locator('.drill-field input').fill(reply);
  await click(page, '[data-drill-grade]');
}

async function fit(page, variant) {
  const sample = await page.evaluate(inspectPage, { within: '[data-drill]' });
  const failures = evaluateSample({ ...variant, ...sample });
  assert.deepEqual(failures.slice(0, 3), []);
}

async function practice(page, variant) {
  await visit(page, '');
  await click(page, '[data-drill-entry]');
  await view(page, 'home');
  if (variant.scale === 1) {
    const start = await page.locator('[data-drill-start]').boundingBox();
    assert(start && start.y >= 0 && start.y + start.height <= variant.height,
      `開始ボタンが最初の画面の外 ${JSON.stringify(start)}`);
  }
  await fit(page, variant);
  await click(page, '[data-drill-start]');
  await view(page, 'question');
  await fit(page, variant);
  await click(page, '[data-drill-grade]');
  assert.match(await page.locator('.drill-warning').innerText(), /入れて/);
  await typeAnswer(page, stages[0].make(1), '999999');
  await btn(page, '答えと考え方を見る').click();
  await page.locator('.drill-field input').fill('');
  await click(page, '[data-drill-grade]');
  assert.match(await page.locator('.drill-feedback').innerText(), /答え/);
  await fit(page, variant);
  const wide = stages[0].make(1).answer.replace(/\d/g, n => String.fromCharCode(n.charCodeAt(0) + 65248));
  await typeAnswer(page, stages[0].make(1), wide);
  await view(page, 'answer');
  await fit(page, variant);
  await click(page, '[data-drill-next]');
  await click(page, '[data-drill-pause]');
  await page.reload();
  await view(page, 'home');
  assert.match(await page.locator('[data-drill-start]').innerText(), /2問目/);
  await page.locator('.drill-explanation summary').click();
  await page.locator('.drill-explanation .drill-code').waitFor();
  await click(page, '[data-drill-start]');
  for (let i = 2; i <= 5; i++) {
    await typeAnswer(page, stages[0].make(i));
    await click(page, '[data-drill-next]');
  }
  await view(page, 'result');
  await fit(page, variant);
  assert.match(await page.locator(work).innerText(), /自力で正解 4問/);
  let book = await stored(page);
  assert.equal(book.records[1].level, 0);
  assert.equal(book.records[1].retry, true);
  assert.ok(!JSON.stringify(book).includes('999999'));
  await btn(page, '別の5問を解く').click();
  for (let i = 6; i <= 10; i++) {
    await typeAnswer(page, stages[0].make(i));
    await click(page, '[data-drill-next]');
  }
  await view(page, 'result');
  book = await stored(page);
  assert.equal(book.records[1].level, 1);
  assert.equal(book.next, 2);
  await click(page, '[data-drill-finish]');
  await view(page, 'home');
  assert.equal(await page.locator(work).getAttribute('data-step'), '2');
  await page.locator('.drill-chapter summary').last().click();
  await fit(page, variant);
  await click(page, '[data-stage-link="50"]');
  await click(page, '[data-drill-start]');
  for (let n = 1; n <= 3; n++) {
    if (n === 3) await fit(page, variant);
    await typeAnswer(page, stages[49].make(n));
    await click(page, '[data-drill-next]');
  }
  await click(page, '[data-drill-pause]');
  await click(page, '[data-drill-paper]');
  assert.equal(await page.locator('.drill-paper-task:visible').count(), 5);
  await page.locator('.print-toggle').click();
  assert.equal(await page.locator('.drill-paper-task:visible').count(), 10);
  const choice = page.getByLabel('印刷する組');
  assert.equal(await choice.inputValue(), '1');
  await choice.selectOption('4');
  assert.match(await page.locator('.drill-print-key h2').innerText(), /第4組/);
  assert.equal(await page.locator('.drill-sheets .drill-paper-task pre').first().textContent(), stages[49].make(16).code);
  await fit(page, variant);
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('.drill-paper button:visible').count(), 0);
  await page.locator('.drill-print-key').waitFor();
  await page.emulateMedia({ media: 'screen' });
  assert.equal((await stored(page)).records[50].solved, 3);
}

async function placement(page) {
  await visit(page);
  await click(page, '[data-placement]');
  const first = placementStages[0].make(placementIndex);
  await typeAnswer(page, first, '99');
  assert.match(await page.locator('.drill-feedback').innerText(), /もう一度/);
  for (const s of placementStages.slice(0, 3)) await typeAnswer(page, s.make(placementIndex));
  await btn(page, 'まだ分からない').click();
  assert.equal(await page.locator(work).getAttribute('data-step'), '16');
  await btn(page, 'この段階を選ぶ').click();
  await page.reload();
  await view(page, 'home');
  assert.equal(await page.locator(work).getAttribute('data-step'), '16');
  assert.deepEqual((await stored(page)).records, {});
  await click(page, '[data-drill-start]');
  await btn(page, 'ヒント').click();
  assert.equal(await page.locator('.drill-feedback:focus').count(), 1);
  await typeAnswer(page, stages[15].make(1));
  await click(page, '[data-drill-next]');
  assert.equal((await stored(page)).records[16].help, 1);
  await click(page, '[data-drill-pause]');
  await page.locator('.drill-chapter summary').first().click();
  await click(page, '[data-check-chapter="1"]');
  for (const s of stages.slice(0, 5)) await typeAnswer(page, s.make(placementIndex));
  await view(page, 'suggestion');
  assert.equal(await page.locator(work).getAttribute('data-step'), '6');
  assert.equal((await stored(page)).records[16].solved, 1);
}

async function memory(page) {
  await visit(page);
  const other = await page.context().newPage();
  try {
    await visit(other);
    await click(other, '[data-placement]');
    await click(page, '[data-drill-start]');
    await typeAnswer(page, stages[0].make(1));
    await other.locator('[data-tab-notice]').waitFor();
    await view(other, 'placement');
    await btn(other, '確認をやめる').click();
    await click(other, '[data-drill-start]');
    await typeAnswer(other, stages[0].make(2));
    await view(page, 'home');
    await page.locator('[data-drill-start]').filter({ hasText: '3問目' }).waitFor();
    page.once('dialog', dialog => dialog.accept());
    await click(page, '[data-reset-progress]');
    await view(other, 'home');
    assert.equal(await stored(other), null);
    assert.equal(await other.locator('[data-drill-start]').innerText(), '5問を始める');
  } finally { await other.close(); }
}

async function calendar(page) {
  const day = '2028-02-28';
  await page.clock.setFixedTime(new Date(day + 'T12:00:00Z'));
  await visit(page);
  let book = beginSheet(blankBook(), 5);
  for (let i = 0; i < 5; i++) book = solve(book, day);
  await save(page, book);
  await page.reload();
  await view(page, 'home');
  assert.equal(await page.locator(work).getAttribute('data-step'), '6');
  await page.clock.setFixedTime(new Date('2028-02-29T12:00:00Z'));
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  assert.match(await page.locator('[data-drill-start]').innerText(), /復習/);
  await click(page, '[data-drill-start]');
  for (let i = 6; i <= 10; i++) {
    await typeAnswer(page, stages[4].make(i));
    await click(page, '[data-drill-next]');
  }
  assert.equal((await stored(page)).records[5].due, '2028-03-03');
}

async function verify(browserType) {
  const browser = await browserType.launch();
  const errors = [];
  const problems = [];
  const phone = variants.find(v => v.width === 375 && v.theme === 'light' && v.scale === 1);
  async function scenario(name, fn, variant = phone) {
    const { width, height, theme, touch, scale } = variant;
    const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: theme, hasTouch: touch,
      isMobile: touch && browserType !== firefox, timezoneId: 'Asia/Tokyo', reducedMotion: 'reduce' });
    try {
      ctx.on('weberror', event => errors.push(String(event.error())));
      const page = await ctx.newPage();
      page.setDefaultTimeout(remote ? 60000 : 10000);
      if (scale !== 1) {
        const session = await ctx.newCDPSession(page);
        await session.send('Page.enable');
        await session.send('Page.setFontSizes', { fontSizes: { standard: 16 * scale, fixed: 13 * scale } });
      }
      await check(`${browserType.name()} ${name}`, () => fn(page, variant));
    } catch (error) {
      problems.push([name, error.message.slice(0, 700)]);
      console.error(error.message.slice(0, 700));
    } finally { await ctx.close(); }
  }

  try {
    const configurations = remote ? [phone] : browserType === chromium ? variants : variants.filter(v => v.scale === 1);
    for (const v of configurations) await scenario(`${v.width}px ${v.theme} ×${v.scale} 演習と印刷`, practice, v);
    await scenario('開始位置と章ごとの確認', placement);
    await scenario('別タブとリセット', memory);
    await scenario('復習の予定と日付変更', calendar);
    await scenario('保存不可でも続けられる', async page => {
      await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
        get() { throw new DOMException('Unavailable', 'SecurityError'); },
      }));
      await visit(page);
      await page.locator('[data-storage-warning]').waitFor();
      const theme = page.locator('starlight-theme-select select');
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
      await theme.first().evaluate(menu => { menu.value = 'dark'; menu.dispatchEvent(new Event('change')); });
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
      assert.ok(await theme.evaluateAll(items => items.length && items.every(menu => menu.value === 'dark')));
      await click(page, '[data-drill-start]');
      await typeAnswer(page, stages[0].make(1));
      await click(page, '[data-drill-next]');
      await click(page, '[data-drill-pause]');
      assert.match(await page.locator('[data-drill-start]').innerText(), /2問目/);
    });
    await scenario('容量不足と翌日のトップ表示', async page => {
      await page.clock.setFixedTime(new Date('2028-03-02T08:00:00Z'));
      await visit(page);
      let book = beginSheet(blankBook(), 20);
      for (let i = 0; i < 5; i++) book = solve(book, '2028-03-02');
      await save(page, book);
      await visit(page, '');
      await page.locator('[data-drill-entry]').filter({ hasText: '段階 21' }).waitFor();
      await page.clock.setFixedTime(new Date('2028-03-03T08:00:00Z'));
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
      await page.locator('[data-drill-entry]').filter({ hasText: '復習 20' }).click();
      await view(page, 'home');
      await page.evaluate(k => {
        const set = Storage.prototype.setItem;
        Storage.prototype.setItem = function (name, value) {
          if (name === k) throw new DOMException('Full', 'QuotaExceededError');
          return set.call(this, name, value);
        };
      }, key);
      await click(page, '[data-drill-start]');
      await page.locator('[data-storage-warning]').waitFor();
      await typeAnswer(page, stages[19].make(6));
      await click(page, '[data-drill-next]');
      await click(page, '[data-drill-pause]');
      assert.match(await page.locator('[data-drill-start]').innerText(), /2問目/);
      assert.deepEqual(await stored(page), book);
    });
    await scenario('キーボードと実際の C# 出力', async page => {
      await visit(page);
      await page.locator('[data-drill-start]').focus();
      await page.keyboard.press('Enter');
      await page.locator('.drill-field input').fill(stages[0].make(1).answer);
      await page.keyboard.press('Enter');
      await view(page, 'answer');
      await click(page, '[data-drill-run]');
      await page.getByRole('status').filter({ hasText: '実行結果' }).waitFor({ timeout: 90000 });
      assert.equal((await page.locator('[data-drill-run] + span').innerText()).trim(), '実行結果　' + stages[0].make(1).answer);
    });
    assert.deepEqual(errors, []);
    assert.deepEqual(problems.map(([name]) => name), []);
  } finally { await browser.close(); }
}

try {
  for (const browserType of engines) await verify(browserType);
  console.log(`毎日5問の検査 ${passed} 件成功`);
} finally { await site.close?.(); }
