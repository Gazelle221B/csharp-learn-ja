import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';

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
    const player = document.querySelector('.viz-player');
    const stage = document.querySelector('.viz-stage');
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
  const player = page.locator('.viz-player');
  const next = player.getByRole('button', { name: '次の段階へ' });
  const note = player.locator('.viz-note');
  const [current, total] = (await player.locator('.viz-count').innerText()).split('/').map(Number);
  assert.equal(current, 1, description);
  assert.ok(total >= 1, description);
  assert.equal(await note.getAttribute('aria-live'), 'polite', description);
  assert.equal(await player.getByRole('button', { name: '自動再生', exact: true }).isDisabled(), true);

  for (let step = 1; step <= total; step += 1) {
    assert.equal(await player.getAttribute('data-step'), String(step - 1), description);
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
    server = await preview({ root, configFile: false, preview: { host: '127.0.0.1', port: 4173 } });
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
  assert.ok(ids.length >= 18, '図解一覧に C# の 18 図解が必要です');

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const theme of themes) {
      for (const id of ids) {
        await page.goto(url);
        await click(page.locator(`[data-width="${width}"]`));
        await click(page.locator(`[data-theme-value="${theme}"]`));
        await click(page.locator(`[data-viz-id="${id}"]`));
        await page.locator(`.viz-player[data-viz-theme="${theme}"] .viz-stage > *`).first().waitFor();
        assert.ok((await page.title()).startsWith(id));
        await stepThrough(page, `${id} ${width}px ${theme}`, `${id}-${width}-${theme}.png`);

        if (width === 375 && theme === 'light') {
          const player = page.locator('.viz-player');
          await press(player, 'Home');
          assert.equal(await player.getAttribute('data-step'), '0');
          await press(player, 'ArrowRight');
          assert.equal(await player.getAttribute('data-step'), '1');
          await press(player, 'ArrowLeft');
          assert.equal(await player.getAttribute('data-step'), '0');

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
