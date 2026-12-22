import assert from 'node:assert/strict';
import { parseArgs } from 'node:util';
import { basename } from 'node:path';
import { mkdir, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('./', import.meta.url));
const screenshots = new URL('./screenshots/', import.meta.url);
const errors = [];
const widths = [375, 1200];
const themes = ['light', 'dark'];
let server;
let browser;
let context;
const { values } = parseArgs({ options: { only: { type: 'string' }, screenshots: { type: 'boolean' } } });
const pages = [];
const cdpUrl = process.env.VIZ_CDP_URL;

function click(locator) {
  return cdpUrl ? locator.evaluate((element) => element.click()) : locator.click();
}

function press(player, key) {
  return cdpUrl ? player.dispatchEvent('keydown', { key }) : player.press(key);
}

async function checkLayout(page, description) {
  const problems = await page.evaluate(() => {
    const viewport = document.documentElement;
    const player = document.querySelector('.viz-player, .uviz-root');
    const stage = document.querySelector('.viz-stage, .uviz-stage');
    const overflow = [viewport, player, stage].filter(
      (el) => el && el.scrollWidth > el.clientWidth + 1,
    ).map((el) => el.className || el.tagName);
    for (const text of stage?.querySelectorAll('svg text') ?? []) {
      const bounds = text.getBoundingClientRect();
      const svg = text.ownerSVGElement.getBoundingClientRect();
      if (bounds.left < svg.left - 1 || bounds.right > svg.right + 1 ||
          bounds.top < svg.top - 1 || bounds.bottom > svg.bottom + 1) {
        overflow.push(`SVG の枠からはみ出す文字 (${text.textContent})`);
      }
    }
    return overflow;
  });
  if (problems.length) errors.push(`${description} — ${problems.join(', ')}`);
}

async function stepThrough(page, state, screenshotName) {
  state.step = 1;
  const { description } = state;
  const unity = await page.locator('.uviz-root').count() > 0;
  const player = page.locator(unity ? '.uviz-root' : '.viz-player');
  const next = player.getByRole('button', { name: '次の段階へ' });
  const note = player.locator(unity ? '.uviz-caption' : '.viz-note');
  const counter = player.locator(unity ? '.uviz-step-counter' : '.viz-count');
  const [current, total] = (await counter.innerText()).split('/').map(Number);
  assert.equal(current, 1, description);
  assert.ok(total >= 1, description);
  assert.equal(await note.getAttribute('aria-live'), 'polite', description);
  if (!unity) {
    assert.equal(await player.getByRole('button', { name: '自動再生', exact: true }).isDisabled(), true);
  }

  for (let step = 1; step <= total; step += 1) {
    state.step = step;
    assert.equal(Number((await counter.innerText()).split('/')[0]), step, description);
    assert.ok((await note.innerText()).trim(), `${description} 段階 ${step} の説明`);
    await checkLayout(page, `${description} 段階 ${step}`);
    if (values.screenshots && screenshotName && step === Math.ceil(total / 2)) {
      await page.screenshot({ path: fileURLToPath(new URL(screenshotName, screenshots)), fullPage: true });
    }
    if (step < total) await click(next);
  }
  assert.equal(await next.isDisabled(), true, `${description} の最後`);
}

// This diagram uses a time slider instead of numbered steps.
async function checkTimeSlider(page, state, screenshotName) {
  const slider = page.getByRole('slider');
  const note = page.locator('.values');
  assert.equal(await note.getAttribute('aria-live'), 'polite');
  assert.ok(await page.getByRole('button', { name: '時刻を自動再生または停止' }).isDisabled());
  assert.deepEqual(await slider.evaluate(({ min, max, step }) => [min, max, step]), ['0', '2', '0.01']);
  assert.equal(await slider.inputValue(), '0.25');
  await slider.press('Home');
  await slider.press('ArrowRight');
  assert.equal(await slider.inputValue(), '0.01');
  await slider.press('ArrowLeft');
  assert.equal(await slider.inputValue(), '0');
  for (let i = 0; i <= 200; i++) {
    state.step = i + 1;
    const time = (i / 100).toFixed(2);
    await slider.fill(time);
    assert.equal(await page.locator('output').innerText(), time);
    assert.ok((await note.innerText()).trim());
    await checkLayout(page, `${state.description} 段階 ${state.step} (${time}秒)`);
    if (values.screenshots && screenshotName && i === 100) {
      await page.screenshot({ path: fileURLToPath(new URL(screenshotName, screenshots)), fullPage: true });
    }
  }
}

async function openPage(url, state) {
  const page = await context.newPage();
  pages.push(page);
  page.setDefaultTimeout(15000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const report = (message) => errors.push(`${state.description} 段階 ${state.step} — ${message}`);
  page.on('pageerror', (error) => report(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') report(message.text());
  });
  await page.goto(url);
  return page;
}

async function run(page, state, ids, width, theme) {
  await page.setViewportSize({ width, height: 900 });
  await click(page.locator(`[data-width="${Math.max(375, width)}"]`));
  await click(page.locator(`[data-theme-value="${theme}"]`));
  for (const id of ids) {
    state.description = `${id} ${width}px ${theme}`;
    state.step = 1;
    try {
      await page.locator(`[data-viz-id="${id}"]`).evaluate((link) => link.click());
      await page.waitForFunction((id) => document.title.startsWith(id + ' |') &&
        !document.querySelector('#viz-frame').hasAttribute('aria-busy'), id);
      const error = await page.locator('#viz-frame').getAttribute('data-error');
      if (error) throw new Error(error);
      await page.locator(`.viz-player[data-viz-theme="${theme}"] .viz-stage > *, .uviz-root[data-uviz-theme="${theme}"] .uviz-stage > *`).first().waitFor();
      const screenshot = width === 320 ? undefined : `${id}-${width}-${theme}.png`;
      if (id === 'flow-texture-distortion') {
        await checkTimeSlider(page, state, screenshot);
        continue;
      }

      // At 320 px, also exercise each input option and all of its steps.
      const player = page.locator('.viz-player, .uviz-root');
      const select = player.locator('select');
      if (width === 320 && await select.count() === 1) {
        const options = await select.locator('option').evaluateAll((items) => items.map((item) => item.value));
        assert.ok(options.length);
        for (const value of options) {
          state.description = `${id} 320px ${theme} 選択=${value}`;
          state.step = 1;
          await select.selectOption(value);
          await press(player, 'Home');
          await stepThrough(page, state);
        }
      } else {
        await stepThrough(page, state, screenshot);
      }
      if (width === 320) continue;

      if (id === 'math-surfaces') {
        state.step = 5;
        await click(page.getByRole('button', { name: 'Torus 曲面に切り替える', exact: true }));
        assert.equal(await page.locator('.uviz-step-badge').innerText(), '段階 5 / 6');
        assert.match(await page.locator('.uviz-step-title').innerText(), /^Torus/);
        state.step = 1;
        await click(page.getByRole('button', { name: 'Wave 曲面に切り替える', exact: true }));
        assert.equal(await page.locator('.uviz-step-badge').innerText(), '段階 1 / 6');
      }
      if (id === 'transform-hierarchy') {
        await page.locator('.uviz-range').nth(2).fill('20');
        assert.match(await page.locator('.uviz-toolbar').innerText(), /20秒 \(-120°\)/);
      }

      if (width === 375 && theme === 'light') {
        const unity = await page.locator('.uviz-root').count() > 0;
        state.step = 1;
        if (unity) {
          const restart = player.getByRole('button', { name: '最初からやり直す', exact: true });
          if (!await restart.isDisabled()) await click(restart);
          const controls = player.locator('.uviz-player');
          state.step = 2;
          await controls.dispatchEvent('keydown', { key: 'ArrowRight' });
          assert.match(await player.locator('.uviz-step-counter').innerText(), /^2\s*\//);
          state.step = 1;
          await controls.dispatchEvent('keydown', { key: 'ArrowLeft' });
          assert.match(await player.locator('.uviz-step-counter').innerText(), /^1\s*\//);
        } else {
          await press(player, 'Home');
          assert.equal(await player.getAttribute('data-step'), '0');
          state.step = 2;
          await press(player, 'ArrowRight');
          assert.equal(await player.getAttribute('data-step'), '1');
          state.step = 1;
          await press(player, 'ArrowLeft');
          assert.equal(await player.getAttribute('data-step'), '0');
        }
      }
    } catch (error) {
      errors.push(`${state.description} 段階 ${state.step} — ${error.message}`);
    }
  }
  console.log(`${ids.length} 図解 ${width}px ${theme} の検査終了`);
}

async function checkPlayback(page, url, state) {
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto(new URL('#code-trace', url).href);
  const player = page.locator('.viz-player');
  await player.waitFor();
  await click(page.locator('[data-theme-value="dark"]'));
  await page.locator('.viz-player[data-viz-theme="dark"]').waitFor();
  await click(page.locator('[data-width="768"]'));
  assert.ok(await page.locator('#viz-frame').evaluate((frame) => frame.clientWidth === 768));
  assert.match(await player.innerText(), /for \(int i = 1; i <= 3; i\+\+\)/);

  state.step = 2;
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await click(player.getByRole('button', { name: '自動再生', exact: true }));
  await page.locator('.viz-player[data-step="1"]').waitFor();
  await click(player.getByRole('button', { name: '自動再生を一時停止' }));
  state.step = 1;
  await click(player.getByRole('button', { name: '最初から' }));
  assert.equal(await player.getAttribute('data-step'), '0');
}

try {
  if (values.screenshots) await mkdir(screenshots, { recursive: true });
  let url = process.env.VIZ_BASE_URL;
  if (!url) {
    server = await createServer({ root, configFile: fileURLToPath(new URL('./vite.config.ts', import.meta.url)) });
    await server.listen();
    url = server.resolvedUrls.local[0];
  }
  browser = cdpUrl ? await chromium.connectOverCDP(cdpUrl, { timeout: 15000 }) : await chromium.launch();
  context = cdpUrl ? browser.contexts()[0] : await browser.newContext();
  const state = { description: '図解一覧', step: 0 };
  const page = await openPage(url, state);
  const files = await readdir(new URL('../src/viz/', import.meta.url), { recursive: true });
  const expected = files.filter((file) => file.endsWith('.viz.ts')).map((file) => basename(file, '.viz.ts'));
  const listed = await page.locator('[data-viz-id]').evaluateAll((links) => links.map((link) => link.dataset.vizId));
  assert.deepEqual(listed.sort(), expected.sort(), '図解一覧とファイルが一致しません');
  assert.equal(new Set(listed).size, listed.length, '図解 ID は一意である必要があります');
  const ids = listed.filter((id) => values.only === undefined || (values.only && id.includes(values.only)));
  assert.ok(ids.length, `該当する図解がありません: ${values.only}`);

  await Promise.all(widths.flatMap((width) => themes.map(async (theme) => {
    const worker = { description: '図解一覧', step: 0 };
    const tab = await openPage(url, worker);
    await run(tab, worker, ids, width, theme);
    if (width === 375 && theme === 'light') {
      await tab.goto(url);
      await run(tab, worker, ids, 320, theme);
    }
  })));
  if (ids.includes('code-trace')) {
    state.description = 'code-trace 768px dark 自動再生';
    state.step = 1;
    try {
      await checkPlayback(page, url, state);
    } catch (error) {
      errors.push(`${state.description} 段階 ${state.step} — ${error.message}`);
    }
  }
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  }
  console.log(`${ids.length} 図解を検査。問題 ${errors.length} 件。`);
} finally {
  try {
    if (cdpUrl) await Promise.all(pages.map((page) => page.close()));
    else await context?.close();
    await browser?.close();
  } finally {
    await server?.close();
  }
}
