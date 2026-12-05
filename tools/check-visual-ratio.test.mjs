import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import { checkVisualRatios, collectPages, measureDocument, measurePage } from './check-visual-ratio.mjs';
import { startStaticServer } from './static-server.mjs';

let browser;
before(async () => { browser = await chromium.launch({ headless: true }); });
after(async () => { await browser?.close(); });

async function measure(html) {
  const page = await browser.newPage({ viewport: { width: 375, height: 900 } });
  try {
    await page.setContent(`<style>body{margin:0}main{width:300px;height:1000px}svg{display:block}</style>${html}`);
    return await page.evaluate(measureDocument);
  } finally {
    await page.close();
  }
}

test('measures the 30 percent boundary, 20 percent, and icons with real browser rectangles', async () => {
  assert.equal((await measure('<main><svg width="300" height="300"><rect width="300" height="300"/></svg></main>')).ratio, 0.3);
  assert.equal((await measure('<main><svg width="300" height="200"><rect width="300" height="200"/></svg></main>')).ratio, 0.2);
  const icons = await measure('<main><svg width="63" height="300"></svg><svg width="300" height="47"></svg></main>');
  assert.equal(icons.ratio, 0);
  assert.equal(icons.count, 0);
});

test('clips to the markdown body and counts nested figures once', async () => {
  const result = await measure(`<main><div class="sl-markdown-content" style="width:200px;height:400px;position:relative">
    <figure class="viz-figure" style="margin:0;width:300px;height:200px">
      <svg width="300" height="200"><rect width="300" height="200"/></svg>
    </figure>
    <svg width="200" height="200" style="position:absolute;top:300px"></svg>
    <svg width="200" height="200" style="display:none"></svg>
    <svg width="200" height="200" style="opacity:0"></svg>
  </div></main>`);
  assert.equal(result.bodyArea, 80_000);
  assert.equal(result.visualArea, 60_000);
  assert.equal(result.ratio, 0.75);
  assert.equal(result.count, 2);
});

test('does not count captions or explanatory paragraphs inside a figure as picture', async () => {
  const result = await measure(`<main>
    <figure class="viz-figure" style="margin:0;width:300px;height:300px">
      <svg width="300" height="200" style="display:block"><rect width="300" height="200"/></svg>
      <p style="margin:0;height:40px">この段階の説明</p>
      <figcaption style="height:60px">図の説明</figcaption>
    </figure>
  </main>`);
  assert.equal(result.visualArea, 300 * 200);
  assert.equal(result.count, 1);
});

test('counts only the part of a picture that a clipping ancestor shows, and keeps short labels', async () => {
  const clipped = await measure(`<main>
    <div style="height:100px;overflow:hidden"><svg width="300" height="500" style="display:block"></svg></div>
  </main>`);
  assert.equal(clipped.visualArea, 300 * 100);
  // overflow clips at the padding edge: a 10px border leaves 280 × 80 visible.
  const bordered = await measure(`<main>
    <div style="box-sizing:border-box;width:300px;height:100px;border:10px solid;overflow:hidden">
      <svg width="300" height="500" style="display:block"></svg>
    </div>
  </main>`);
  assert.equal(bordered.visualArea, 280 * 80);
  // Only the shown prose is subtracted: the caption at the bottom is hidden,
  // so the visible 300 × 100 of drawing counts in full.
  const hiddenCaption = await measure(`<main>
    <div style="height:100px;overflow:hidden">
      <figure class="viz-figure" style="margin:0;width:300px;height:300px">
        <svg width="300" height="200" style="display:block"></svg>
        <figcaption style="height:100px">説明</figcaption>
      </figure>
    </div>
  </main>`);
  assert.equal(hiddenCaption.visualArea, 300 * 100);
  const labelled = await measure(`<main>
    <figure class="viz-figure" style="margin:0;width:300px;height:200px">
      <strong style="display:block;height:50px">ラベル</strong><span style="display:block;height:50px">値</span>
    </figure>
  </main>`);
  assert.equal(labelled.visualArea, 300 * 200);
});

test('includes qualifying boundary sizes and map components, ignoring hidden ancestors', async () => {
  const result = await measure(`<main>
    <svg width="64" height="48"></svg>
    <div data-knowledge-map style="width:300px;height:100px"><svg width="100" height="60"></svg></div>
    <div hidden><svg width="200" height="200"></svg></div>
  </main>`);
  assert.equal(result.visualArea, 64 * 48 + 30_000);
  assert.equal(result.count, 2);
});

test('keeps an empty generated markdown container below the threshold', async () => {
  assert.deepEqual(await measure('<main><div class="sl-markdown-content"></div></main>'),
    { ratio: 0, visualArea: 0, bodyArea: 0, count: 0 });
});

test('pending entries fail when missing, duplicated, stale, unknown, or invalid', () => {
  const results = [{ route: 'done/', ratio: 0.3 }, { route: 'later/', ratio: 0.2 }];
  const pending = { pages: ['later/'], excluded: {} };
  assert.deepEqual(checkVisualRatios(results, pending), []);
  assert.match(checkVisualRatios(results, { ...pending, pages: [] }).join('\n'), /3 割未満.*later\//);
  assert.match(checkVisualRatios(results, { ...pending, pages: ['done/', 'later/'] }).join('\n'), /一覧から削除.*done\//);
  assert.match(checkVisualRatios(results, { ...pending, pages: ['later/', 'later/'] }).join('\n'), /重複/);
  assert.match(checkVisualRatios(results, { ...pending, pages: ['later/', 'absent/'] }).join('\n'), /存在しません/);
  assert.match(checkVisualRatios(results, []).join('\n'), /pages 配列/);
  assert.match(checkVisualRatios(results, pending, [...results.map(({ route }) => route), 'unmeasured/']).join('\n'), /計測されていない.*unmeasured\//);
  assert.match(checkVisualRatios([{ route: 'broken/', ratio: NaN }], { pages: [], excluded: {} }).join('\n'), /不正/);
});

test('fragment exemptions require a reason and cannot exempt standalone pages', () => {
  const results = [{ route: 'page/', ratio: 0.4 }];
  const routes = ['page/', 'map-content/'];
  assert.deepEqual(checkVisualRatios(results, { pages: [], excluded: { 'map-content/': '地図ダイアログの部品' } }, routes), []);
  assert.match(checkVisualRatios(results, { pages: [], excluded: {} }, routes).join('\n'), /対象外理由/);
  assert.match(checkVisualRatios(results, { pages: [], excluded: { 'map-content/': '' } }, routes).join('\n'), /理由を書いて/);
  assert.match(checkVisualRatios(results, { pages: [], excluded: { 'page/': '後で' } }, routes).join('\n'), /単独ページを対象外/);
});

test('static-server route discovery and late mounted figures work at both widths', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'visual-ratio-test-'));
  let site;
  const page = await browser.newPage();
  try {
    await mkdir(path.join(directory, 'lesson'));
    await writeFile(path.join(directory, 'index.html'), '<main>home</main>');
    await writeFile(path.join(directory, '404.html'), '<main>error</main>');
    await writeFile(path.join(directory, 'lesson/index.html'), `<!doctype html><style>
      body{margin:0}main{width:100%;min-height:3000px}.viz-figure{margin:0;height:450px;width:100%}
      [data-viz-slot]{height:100%}
      learn-code{display:block}textarea:not([hidden]){display:block;height:600px}
      @media(min-width:1000px){.viz-figure{height:300px}}
      </style><main><div style="height:1900px"></div>
      <div class="viz-figure"><div data-viz-slot aria-busy="true" data-delay="100"></div></div>
      <div class="viz-figure"><div data-viz-slot aria-busy="true" data-delay="350"></div></div>
      <learn-code><textarea data-source></textarea><div data-editor hidden>Ready</div></learn-code></main>
      <script>
        const observer = new IntersectionObserver(entries => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            observer.unobserve(entry.target);
            const slot = entry.target.querySelector('[data-viz-slot]');
            setTimeout(() => {
              slot.innerHTML = '<svg width="100" height="100"><rect width="100" height="100"/></svg>';
              slot.removeAttribute('aria-busy');
              slot.setAttribute('data-loaded', '');
            }, Number(slot.dataset.delay));
          }
        });
        document.querySelectorAll('.viz-figure').forEach(figure => observer.observe(figure));
        new IntersectionObserver(([entry], editorObserver) => {
          if (!entry.isIntersecting) return;
          editorObserver.disconnect();
          setTimeout(() => {
            entry.target.querySelector('[data-source]').hidden = true;
            entry.target.querySelector('[data-editor]').hidden = false;
          }, 600);
        }).observe(document.querySelector('learn-code'));
      </script>`);
    assert.deepEqual(await collectPages(directory), ['', '404.html', 'lesson/']);
    site = await startStaticServer({ root: directory });
    const narrow = await measurePage(page, site.url + 'lesson/', 375);
    const wide = await measurePage(page, site.url + 'lesson/', 1280);
    assert.equal(narrow.ratio, 0.3);
    assert.equal(narrow.count, 2);
    assert.equal(wide.ratio, 0.2);
    assert.equal(Math.min(narrow.ratio, wide.ratio), 0.2);
    assert.ok(await page.evaluate(() => scrollY > 0));
  } finally {
    await page.close();
    await site?.close();
    await rm(directory, { recursive: true, force: true });
  }
});

test('a timed-out attempt is abandoned on a fresh page before the retry', async () => {
  const fakePage = (goto) => {
    const page = { closed: false, viewports: [] };
    page.setViewportSize = async (size) => { page.viewports.push(size.width); };
    page.goto = goto;
    page.locator = () => ({ elementHandles: async () => [] });
    page.evaluate = async (fn) => (fn === measureDocument ? { ratio: 0.42 } : undefined);
    page.close = async () => { page.closed = true; };
    return page;
  };
  const stuck = fakePage(() => new Promise(() => {}));
  const healthy = fakePage(async () => ({ ok: () => true }));
  const slot = { page: stuck, reopen: async () => healthy };
  const result = await measurePage(slot, 'http://example.test/', 375, { timeoutMs: 50 });
  assert.equal(result.ratio, 0.42);
  assert.equal(stuck.closed, true);
  assert.equal(slot.page, healthy);
  assert.deepEqual(healthy.viewports, [375]);
});
