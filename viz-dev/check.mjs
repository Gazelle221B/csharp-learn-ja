import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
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
let page;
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

async function stepThrough(page, description, screenshotName) {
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
    assert.equal(Number((await counter.innerText()).split('/')[0]), step, description);
    assert.ok((await note.innerText()).trim(), `${description} 段階 ${step} の説明`);
    await checkLayout(page, `${description} 段階 ${step}`);
    if (screenshotName && step === Math.ceil(total / 2)) {
      await page.screenshot({ path: fileURLToPath(new URL(screenshotName, screenshots)), fullPage: true });
    }
    if (step < total) await click(next);
  }
  assert.equal(await next.isDisabled(), true, `${description} の最後`);
}

try {
  await mkdir(screenshots, { recursive: true });
  let url = process.env.VIZ_BASE_URL;
  if (!url) {
    server = await createServer({ root, configFile: fileURLToPath(new URL('./vite.config.ts', import.meta.url)) });
    await server.listen();
    url = server.resolvedUrls.local[0];
  }
  browser = cdpUrl ? await chromium.connectOverCDP(cdpUrl, { timeout: 15000 }) : await chromium.launch();
  context = cdpUrl ? browser.contexts()[0] : await browser.newContext();
  page = await context.newPage();
  page.setDefaultTimeout(15000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  page.on('pageerror', (error) => errors.push(`${page.url()}: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`${page.url()}: ${message.text()}`);
  });

  await page.goto(url);
  const ids = await page.locator('[data-viz-id]').evaluateAll((links) => links.map((link) => link.dataset.vizId));
  assert.equal(ids.length, 24, '図解一覧に C# 18 個と Unity 6 個が必要です');
  assert.equal(new Set(ids).size, ids.length, '図解 ID は一意である必要があります');

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const theme of themes) {
      for (const id of ids) {
        await page.goto(url);
        await click(page.locator(`[data-width="${width}"]`));
        await click(page.locator(`[data-theme-value="${theme}"]`));
        await click(page.locator(`[data-viz-id="${id}"]`));
        await page.locator(`.viz-player[data-viz-theme="${theme}"] .viz-stage > *, .uviz-root[data-uviz-theme="${theme}"] .uviz-stage > *`).first().waitFor();
        assert.ok((await page.title()).startsWith(id));
        await stepThrough(page, `${id} ${width}px ${theme}`, `${id}-${width}-${theme}.png`);

        if (id === 'math-surfaces') {
          await click(page.getByRole('button', { name: 'Torus 曲面に切り替える', exact: true }));
          assert.equal(await page.locator('.uviz-step-badge').innerText(), '段階 5 / 6');
          assert.match(await page.locator('.uviz-step-title').innerText(), /^Torus/);
          await click(page.getByRole('button', { name: 'Wave 曲面に切り替える', exact: true }));
          assert.equal(await page.locator('.uviz-step-badge').innerText(), '段階 1 / 6');
        }
        if (id === 'transform-hierarchy') {
          await page.locator('.uviz-range').nth(2).fill('20');
          assert.match(await page.locator('.uviz-toolbar').innerText(), /20秒 \(-120°\)/);
        }

        if (width === 375 && theme === 'light') {
          const unity = await page.locator('.uviz-root').count() > 0;
          const player = page.locator(unity ? '.uviz-root' : '.viz-player');
          if (unity) {
            const restart = player.getByRole('button', { name: '最初からやり直す', exact: true });
            if (!await restart.isDisabled()) await click(restart);
            const controls = player.locator('.uviz-player');
            await controls.dispatchEvent('keydown', { key: 'ArrowRight' });
            assert.match(await player.locator('.uviz-step-counter').innerText(), /^2\s*\//);
            await controls.dispatchEvent('keydown', { key: 'ArrowLeft' });
            assert.match(await player.locator('.uviz-step-counter').innerText(), /^1\s*\//);
          } else {
            await press(player, 'Home');
            assert.equal(await player.getAttribute('data-step'), '0');
            await press(player, 'ArrowRight');
            assert.equal(await player.getAttribute('data-step'), '1');
            await press(player, 'ArrowLeft');
            assert.equal(await player.getAttribute('data-step'), '0');
          }

          // At 320 px, also exercise each input option and all of its steps.
          await page.setViewportSize({ width: 320, height: 900 });
          const select = player.locator('select');
          if (await select.count() === 1) {
            const values = await select.locator('option').evaluateAll((options) => options.map((option) => option.value));
            for (const value of values) {
              await select.selectOption(value);
              await press(player, 'Home');
              await stepThrough(page, `${id} 320px 選択=${value}`);
            }
          } else {
            await stepThrough(page, `${id} 320px`);
          }
          await page.setViewportSize({ width, height: 900 });
        }
      }
      console.log(`${ids.length} 図解 ${width}px ${theme} の全段階を確認`);
    }
  }

  await page.goto(new URL('#code-trace', url).href);
  const player = page.locator('.viz-player');
  await player.waitFor();
  await click(page.locator('[data-theme-value="dark"]'));
  await page.locator('.viz-player[data-viz-theme="dark"]').waitFor();
  await click(page.locator('[data-width="768"]'));
  assert.ok(await page.locator('#viz-frame').evaluate((frame) => frame.clientWidth === 768));
  assert.match(await player.innerText(), /for \(int i = 1; i <= 3; i\+\+\)/);

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await click(player.getByRole('button', { name: '自動再生', exact: true }));
  await page.locator('.viz-player[data-step="1"]').waitFor();
  await click(player.getByRole('button', { name: '自動再生を一時停止' }));
  await click(player.getByRole('button', { name: '最初から' }));
  assert.equal(await player.getAttribute('data-step'), '0');

  assert.deepEqual(errors, []);
  console.log(`${ids.length * widths.length * themes.length} 枚撮影。コンソールエラーと横スクロールは 0 件。`);
} finally {
  try {
    if (cdpUrl) await page?.close();
    else await context?.close();
    await browser?.close();
  } finally {
    await server?.close();
  }
}
