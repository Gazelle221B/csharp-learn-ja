import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { startStaticServer } from './static-server.mjs';

const site = await startStaticServer();
const lesson = 'get-started/04-variables-and-types/';
const shell = 'missing-semester/01-shell/';
const first = page => page.locator('learn-code:has([data-rewrite])').first();
const terminal = page => page.locator('[data-shell-session="l1-echo"]');
const errors = [];
const alternative = 'Console.WriteLine(20); Console.WriteLine(21); Console.WriteLine(22);';

async function enter(page) {
  const panel = first(page);
  await panel.scrollIntoViewIfNeeded();
  await panel.locator('.cm-content').waitFor();
  await panel.locator('[data-action="rewrite"]').focus();
  await page.keyboard.press('Enter');
  await panel.locator('[data-level="1"][aria-pressed=true]').waitFor();
  return panel;
}

async function edit(page, panel, text) {
  await panel.locator('.cm-content').focus();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText(text);
}

async function grade(page, panel, code, match) {
  await edit(page, panel, code);
  await page.keyboard.press('ControlOrMeta+Enter');
  const status = panel.locator('[data-status]');
  await status.filter({ hasText: /合格|✕/ }).waitFor({ timeout: 120000 });
  assert.match(await status.innerText(), match);
}

async function keyboard(page) {
  await page.goto(site.url + lesson);
  const panel = await enter(page);
  assert.equal(await panel.locator('[data-target]').innerText().then(s => s.trim()), '20\n21\n22');
  assert.match(await panel.locator('.cm-content').innerText(), /ここに書く/);
  assert.ok(await panel.locator('[data-level="1"]').evaluate(el => el === document.activeElement));
  for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
  assert.ok(await panel.locator('.cm-content').evaluate(el => el === document.activeElement));
  await grade(page, panel, 'Console.WriteLine( // ここに書く', /まだ「\/\/ ここに書く」が残っています。/);
  await grade(page, panel, alternative + ' // ここに書く', /すべて書き換え/);
  await grade(page, panel, 'Console.WriteLine(23);', /出力が違います/);
  assert.match(await panel.locator('[data-diff] pre').innerText(), /＋ 23/);
  await grade(page, panel, alternative, /合格　自分で書けた/);
  await page.keyboard.press('Escape');
  assert.ok(await panel.locator('[data-action="run"]').evaluate(el => el === document.activeElement));
  const next = panel.locator('[data-next-level]');
  await next.press('Enter');
  assert.ok((await panel.locator('.cm-content').innerText()).split('ここに書く').length > 2);
  await edit(page, panel, '// 書きかけ');
  await panel.locator('[data-peek]').press('Enter');
  assert.match(await panel.locator('[data-original]').innerText(), /int age/);
  await panel.locator('[data-back]').press('Enter');
  assert.match(await panel.locator('.cm-content').innerText(), /int age/);
  await page.keyboard.press('Enter');
  assert.equal((await panel.locator('.cm-content').innerText()).trim(), '// 書きかけ');
  await grade(page, panel, alternative, /合格　見本を見て書けた/);
  await panel.locator('[data-action="reset"]').press('Enter');
  await grade(page, panel, alternative, /合格　自分で書けた/);
  await next.press('Enter');
  assert.equal((await panel.locator('.cm-content').innerText()).trim(), '');
  await grade(page, panel, alternative, /合格　見本を見て書けた/);
  await panel.locator('[data-action="reset"]').press('Enter');
  await grade(page, panel, alternative, /合格　自分で書けた/);
  assert.ok(await next.isHidden());
  await page.reload();
  await enter(page);
  for (const n of [1, 2, 3]) {
    await panel.locator('[data-level="' + n + '"]').press('Enter');
    assert.match(await panel.locator('[data-achievement]').innerText(), /自分で書けた/);
  }
  page.once('dialog', dialog => dialog.accept());
  await page.locator('[data-reset-progress]').first().press('Enter');
  await panel.locator('[data-achievement]').waitFor({ state: 'hidden' });
  assert.equal(await page.evaluate(() => localStorage.getItem('cslearn:rewrite:v1')), null);
  console.log('3段階、別解、目印、差分、見本、再挑戦、保存、リセット、キーボード OK');
}

async function exercise(page, blocked = false) {
  await page.goto(site.url + 'about/');
  const panel = page.locator('learn-code[data-exercise-id="about-total"]');
  const badge = panel.locator('[data-exercise-complete]');
  const solution = panel.locator('[data-solution]');
  const peek = async () => {
    page.once('dialog', dialog => dialog.accept());
    await panel.locator('[data-action="solution"]').click();
    await solution.waitFor();
  };
  const solve = async (status, best) => {
    await edit(page, panel, 'Console.WriteLine("合計: 12");');
    await panel.locator('[data-action="grade"]').click();
    const message = panel.locator('[data-status]');
    await message.filter({ hasText: /正解|✕/ }).waitFor({ timeout: 120000 });
    assert.equal(await message.innerText(), status + (blocked ? '（進捗を保存できませんでした）' : ''));
    assert.equal(await badge.innerText(), '✓ 採点済み（' + best + '）');
    assert.ok(await badge.isVisible());
  };
  await panel.scrollIntoViewIfNeeded();
  await panel.locator('.cm-content').waitFor();
  await peek();
  await solve('✓ 正解（見本を見て書けた）', '見本を見て書けた');
  if (!blocked) {
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('cslearn:v1')).exercises['about-total']), true);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('cslearn:exercise-mode:v1'))['about-total']), 'helped');
  }
  await panel.locator('[data-action="reset"]').click();
  assert.ok(await solution.isHidden());
  await solve('✓ 正解', '自分で書けた');
  await peek();
  await solve('✓ 正解（見本を見て書けた）', '自分で書けた');
  if (blocked) return;
  await page.reload();
  await badge.waitFor();
  assert.equal(await badge.innerText(), '✓ 採点済み（自分で書けた）');
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('cslearn:exercise-mode:v1'))['about-total']), 'alone');
  // A legacy completion has no mode. Changing just that key must update other tabs.
  const other = await page.context().newPage();
  await other.goto(site.url + 'about/');
  const modes = await other.evaluate(() => localStorage.getItem('cslearn:exercise-mode:v1'));
  await other.evaluate(() => localStorage.removeItem('cslearn:exercise-mode:v1'));
  await badge.filter({ hasText: /^✓ 採点済み$/ }).waitFor();
  await other.evaluate(value => localStorage.setItem('cslearn:exercise-mode:v1', value), modes);
  await badge.filter({ hasText: /自分で書けた/ }).waitFor();
  await other.close();
  page.once('dialog', dialog => dialog.accept());
  await page.locator('[data-reset-progress]').first().press('Enter');
  await badge.waitFor({ state: 'hidden' });
  assert.equal(await page.evaluate(() => localStorage.getItem('cslearn:exercise-mode:v1')), null);
  assert.equal(await page.evaluate(() => localStorage.getItem('cslearn:v1')), null);
  console.log('演習の解答表示、解き直し、記録の優先順位、再読み込み、旧記録、タブ間同期、進捗リセット OK');
}

async function generatedTarget(page) {
  await page.goto(site.url + 'practice/01-janken/');
  const panel = page.locator('learn-code:has([data-rewrite$="03-random/solution.cs"])');
  assert.ok(await panel.isHidden());
  await panel.locator('xpath=ancestor::details[1]').locator('summary').first().click();
  await panel.scrollIntoViewIfNeeded();
  const input = panel.locator('[data-stdin]');
  await input.evaluate(el => { el.value = '123'; });
  await panel.locator('[data-action="rewrite"]').click();
  const target = panel.locator('[data-target]');
  await target.waitFor({ timeout: 120000 });
  assert.match(await target.innerText(), /あなた:/);
  assert.equal((await input.inputValue()).trim(), '42\n0');
  assert.ok(await input.evaluate(el => el.readOnly));
  await grade(page, panel, await panel.locator('[data-source]').evaluate(el => el.defaultValue), /合格/);
  await panel.locator('[data-back]').click();
  assert.equal(await input.inputValue(), '123');
  console.log('.out のない見本と標準入力 OK');
}

async function typeCommands(page) {
  await page.goto(site.url + shell);
  const term = terminal(page);
  await term.locator('[data-type]').press('Enter');
  const input = term.locator('input');
  const task = term.locator('[data-task]');
  const output = term.locator('[data-step-output][aria-live="polite"]');
  assert.equal(await input.getAttribute('aria-describedby'), await task.getAttribute('id'));
  const ids = await page.locator('[data-shell-session] [data-task]').evaluateAll(tasks => tasks.map(t => t.id));
  assert.ok(ids.every(Boolean) && new Set(ids).size === ids.length);
  assert.ok(await input.evaluate(el => el === document.activeElement));
  assert.equal(await term.locator('.shell-command:visible').count(), 0);
  await input.fill('unknown');
  await page.keyboard.press('Enter');
  assert.match(await term.locator('[role=status]').innerText(), /記録したコマンドと違います。.*echo/);
  assert.ok(await term.locator('[data-answer]').isHidden());
  await page.keyboard.press('Enter');
  assert.equal(await term.locator('[data-answer]').innerText(), 'echo hello');
  await input.fill(" echo   'hello' ");
  await page.keyboard.press('Enter');
  assert.equal(await term.locator('.shell-output:visible').count(), 1);
  assert.equal((await output.textContent()).trim(), 'hello');
  assert.equal(await term.locator('[role=status]').textContent(), '✓ 確認しました。次は ' + await task.textContent());
  assert.ok(await term.locator('[data-answer]').isHidden());
  await input.fill('echo hello shell');
  await term.locator('[type=submit]').click();
  assert.equal((await output.textContent()).trim(), 'hello shell');
  assert.equal(await term.locator('[role=status]').textContent(), '✓ 確認しました。次は ' + await task.textContent());
  await input.fill('echo "hello shell"');
  await page.keyboard.press('Enter');
  assert.match(await term.locator('[role=status]').innerText(), /記録したコマンドと違います/);
  await input.fill("echo 'hello     shell'");
  await page.keyboard.press('Enter');
  assert.match(await term.locator('[role=status]').innerText(), /最後まで/);
  assert.equal(await term.locator('.shell-output:visible').count(), 3);
  const hidden = page.locator('[data-shell-session="l1-try-echo"]');
  assert.ok(await hidden.isHidden());
  await hidden.locator('xpath=ancestor::details[1]').locator('summary').first().click();
  await hidden.locator('[data-type]').click();
  assert.equal(await hidden.locator('.shell-command:visible').count(), 0);
  await page.goto(site.url + 'missing-semester/03-data-wrangling/');
  const skip = page.locator('[data-shell-session="l3-sed"]');
  await skip.locator('[data-type]').click();
  assert.ok(await skip.locator('input').isHidden());
  assert.equal(await skip.locator('[type=submit]').getAttribute('aria-describedby'), await skip.locator('[data-task]').getAttribute('id'));
  await skip.getByRole('button', { name: '次へ' }).click();
  assert.ok(await skip.locator('.shell-output').isVisible());
  console.log('入力、助け2段階、正解、次へ、閉じた解答 OK');
}

async function layout(page, panel) {
  const issues = await panel.evaluate(root => {
    const errors = [];
    if (document.documentElement.scrollWidth > innerWidth + 1) errors.push('ページ幅');
    const controls = [...root.querySelectorAll('button, input, summary')].filter(el => el.checkVisibility());
    for (const el of controls) {
      const rect = el.getBoundingClientRect();
      if (rect.width < 48 || rect.height < 48 || rect.left < -1 || rect.right > innerWidth + 1 ||
          el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) errors.push(el.outerHTML.slice(0, 130));
      for (const other of controls) {
        const box = other.getBoundingClientRect();
        if (el !== other && rect.left < box.right && rect.right > box.left && rect.top < box.bottom && rect.bottom > box.top) errors.push('重なり');
      }
    }
    return errors;
  });
  assert.deepEqual(issues, [], page.url() + ' ' + page.viewportSize().width + 'px ' + issues.join(', '));
}

async function screens(browser) {
  let count = 0;
  for (const colorScheme of ['light', 'dark']) for (const scale of [1, 2]) {
    const page = await browser.newPage({ colorScheme, reducedMotion: 'reduce' });
    page.on('pageerror', error => errors.push(error.message));
    if (scale === 2) {
      const session = await page.context().newCDPSession(page);
      await session.send('Page.enable');
      await session.send('Page.setFontSizes', { fontSizes: { standard: 32, fixed: 26 } });
    }
    for (const [kind, route] of [['rewrite', lesson], ['shell', shell]]) {
      await page.goto(site.url + route);
      const panel = kind === 'rewrite' ? await enter(page) : terminal(page);
      if (kind === 'shell') await panel.locator('[data-type]').click();
      assert.equal(await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize)), 16 * scale);
      const checkWidths = async () => {
        for (const width of [320, 375, 768, 1280]) {
          await page.setViewportSize({ width, height: 850 });
          await page.evaluate(() => document.fonts.ready);
          await layout(page, panel);
          count++;
        }
      };
      await checkWidths();
      if (kind === 'rewrite') {
        await panel.locator('[data-peek]').click();
        await panel.locator('[data-original]').waitFor();
        await checkWidths();
        await panel.locator('[data-peek]').click();
        await grade(page, panel, 'Console.WriteLine(23);', /出力が違います/);
        await panel.locator('[data-diff]').waitFor();
        await checkWidths();
        await grade(page, panel, alternative, /合格/);
        await panel.locator('[data-next-level]').waitFor();
        await checkWidths();
        await panel.locator('[data-action="reset"]').click();
      } else {
        await panel.locator('input').fill('unknown');
        await page.keyboard.press('Enter');
        await panel.locator('[role=status]').filter({ hasText: /echo/ }).waitFor();
        await checkWidths();
        await page.keyboard.press('Enter');
        await panel.locator('[data-answer]').waitFor();
        await checkWidths();
      }
      if (scale === 1 && colorScheme === 'light') {
        if (kind === 'shell') {
          await panel.locator('input').fill('echo hello');
          await page.keyboard.press('Enter');
          await panel.locator('input').fill('echo hello shell');
        }
        for (const width of [375, 1280]) {
          await page.setViewportSize({ width, height: 1100 });
          await panel.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
          await page.evaluate(() => document.fonts.ready);
          await page.screenshot({ path: 'reports/' + kind + '-' + width + '.png' });
        }
      }
    }
    await page.close();
  }
  console.log('4幅 × 明暗 × 文字100/200% × 7状態', count, '画面 OK');
}

let browser;
try {
  await mkdir('reports', { recursive: true });
  browser = await chromium.launch();
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  await keyboard(page);
  await exercise(page);
  await generatedTarget(page);
  await typeCommands(page);
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage disabled'); } });
  });
  await page.goto(site.url + lesson);
  const panel = await enter(page);
  await grade(page, panel, alternative, /合格.*保存できません/);
  assert.match(await panel.locator('[data-achievement]').innerText(), /自分で書けた/);
  await exercise(page, true);
  console.log('保存禁止 OK');
  await screens(browser);
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  await site.close();
}
