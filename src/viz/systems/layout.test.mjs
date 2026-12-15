// 狭い画面と文字 200% で、操作できる図のどの段階も、文字が切れず、重ならず、横にはみ出さないことを確かめます。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as bits from './bits.ts';
import { findProblems, openScreen, screens, withBrowser } from './layout-check.mjs';
import * as machine from './machine.ts';
import * as network from './network.ts';
import * as pages from './pages.ts';
import * as work from './process.ts';
import * as stream from './stream.ts';
import * as text from './text.ts';

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, index) => from + index);
const cross = (...lists) => lists.reduce((all, list) => all.flatMap((head) => list.map((item) => [...head, item])), [[]]);

// 図ごとに、操作で出せる状態と描画関数。値が多い図は、端と桁の変わり目を選びます。
const figures = {
  BitDial: [bits.renderBits, cross([4, 8], [false, true], [0, 1, 7, 8, 15, 127, 128, 255])
    .filter(([width, , pattern]) => pattern < 2 ** width).map(([width, signed, pattern]) => ({ width, signed, pattern, moved: 0 }))],
  TextBytes: [text.renderText, text.samples.flatMap((sample, index) =>
    range(0, text.byteLength(sample.text)).map((limit) => ({ sample: index, limit })))],
  TinyMachine: [machine.renderMachine, [0, 3, 5].flatMap((count) => machine.trace(count))],
  RoundRobin: [work.renderProcess, cross(range(1, 5), [0, 1]).map(([slice, cost]) => ({ slice, cost }))],
  AddressSplit: [pages.renderAddress, cross(['A', 'B'], [0, 5, 20, 37, 50, 63]).map(([owner, address]) => ({ owner, address }))],
  PageFrames: [pages.renderFrames, cross([2, 3, 4], [false, true], range(1, pages.references.length)).map(([frames, lru, at]) => ({ frames, lru, at }))],
  ChunkAssembler: [stream.renderStream, cross(['line', 'length'], range(1, 14)).flatMap(([mode, size]) =>
    stream.arrivals({ mode, size, at: 1 }).map((_, index) => ({ mode, size, at: index + 1 })))],
  DeliveryTimeline: [network.renderDelivery, cross(['ordered', 'latest'], [true, false], range(4, 10)).map(([rule, lost, wait]) => ({ rule, lost, wait }))],
};

test('操作できる図は、どの段階でも狭い画面と文字 200% に収まる', async (t) => {
  await withBrowser(async (browser) => {
    for (const [name, [render, states]] of Object.entries(figures)) {
      const css = read('systems.css') + /<style is:global>([\s\S]*?)<\/style>/.exec(read(`${name}.astro`))[1];
      const htmls = states.map((state) => ({ label: JSON.stringify(state).slice(0, 80),
        html: `<figure class="sys-figure"><div class="sys-title">題名</div><div data-part="stage">${render(state)}</div></figure>` }));
      for (const screen of screens) {
        await t.test(`${name} ${screen.name}（${states.length} 段階）`, async () => {
          const page = await openScreen(browser, screen, css);
          assert.deepEqual((await findProblems(page, htmls)).slice(0, 5), []);
          await page.close();
        });
      }
    }
  });
});
