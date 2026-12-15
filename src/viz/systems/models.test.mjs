// 操作できる図の計算から C# の例と同じ書式の文字を作り、code/systems の .out と比べます。
// 図・本文・例が同じ数を見せていることと、つまみの端でも壊れないことを確かめます。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as bits from './bits.ts';
import * as text from './text.ts';
import * as machine from './machine.ts';
import * as work from './process.ts';
import * as pages from './pages.ts';
import * as stream from './stream.ts';
import * as network from './network.ts';

const out = (file) => readFileSync(new URL(`../../../code/systems/${file}.out`, import.meta.url), 'utf8')
  .replace(/\r\n?/g, '\n').replace(/\n$/, '');
const same = (lines, file) => assert.equal(lines.join('\n'), out(file));
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, index) => from + index);

test('01 sign: 4 ビットの 16 通りと、端を越えたときの知らせ', () => {
  same(range(0, 15).map((pattern) => {
    const right = (value) => String(value).padStart(2);
    return `${bits.bits(pattern, 4)}  なし ${right(pattern)}  あり ${right(bits.signedValue(pattern, 4))}`;
  }), '01-bits/sign');

  const at = (signed, pattern) => ({ width: 4, signed, pattern, moved: 0 });
  assert.equal(bits.crossed(bits.move(at(false, 15), 1)), true);
  assert.equal(bits.crossed(bits.move(at(false, 7), 1)), false);
  assert.equal(bits.crossed(bits.move(at(true, 7), 1)), true);
  assert.equal(bits.crossed(bits.move(at(true, 15), 1)), false);
  assert.equal(bits.crossed(bits.move(at(false, 0), -1)), true);
});

test('02 utf8・cut: 1 文字のバイトと、途中で切った結果', () => {
  const lines = ['A', 'é', 'あ', '🍣'].flatMap((char) => {
    const [{ runes: [{ bytes }] }] = text.layout(char);
    const hex = bytes.map((byte) => byte.toString(16).toUpperCase().padStart(2, '0')).join(' ');
    return [`${char}  ${bytes.length} バイト  ${hex}`, `    先頭の並び ${bytes[0].toString(2).padStart(8, '0')}`];
  });
  same(lines, '02-text/utf8');
  same([10, 8, 5].map((limit) => {
    const { naive, kept } = text.cut('ねこ🍣', limit);
    return `${String(limit).padStart(2)} バイト: 「${naive}」 → 「${kept}」`;
  }), '02-text/cut');
  for (const { text: value } of text.samples) {
    for (const limit of range(0, text.byteLength(value))) {
      assert.ok(!text.cut(value, limit).kept.includes('\uFFFD'));
    }
  }
});

test('03 loop: 画面に出る数と命令の数', () => {
  const last = machine.trace(3).at(-1);
  same([...last.screen.map((value) => `画面: ${value}`), `止まるまでに ${last.steps} 命令`], '03-machine/loop');
  for (const count of range(0, 5)) {
    assert.deepEqual(machine.trace(count).at(-1).screen, range(1, count).reverse());
  }
});

test('04 round-robin: 実行の順番と、始まり・終わり', () => {
  const { segments, first, done } = work.schedule(2, 0);
  const right = (value) => String(value).padStart(2);
  same([
    ...segments.map(({ job, start, end }) => `${right(start)}〜${right(end)}: ${work.jobs[job].name}`),
    ...work.jobs.map(({ name }, index) => `${name}: 始まり ${first[index]} / 終わり ${done[index]}`),
  ], '04-process/round-robin');
  for (const slice of range(1, 5)) {
    const plan = work.schedule(slice, 1);
    const switches = plan.segments.filter(({ job }) => job < 0).length;
    assert.equal(plan.total, 10 + switches);
  }
});

test('05 translate・replace・ex2: 番地の変換と追い出し', () => {
  same([['A', 5], ['A', 20], ['A', 50], ['B', 5], ['A', 37]].map(([owner, address]) => {
    const { frame, real } = pages.translate({ owner, address });
    const result = frame === undefined ? 'ページフォールト' : `枠 ${frame} → ${real} 番地`;
    return `${owner} の ${String(address).padStart(2)} 番地 → ${result}`;
  }), '05-pages/translate');

  same([['FIFO:  ', false], ['LRU:   ', true]].map(([name, lru]) => {
    const steps = pages.replacePages(pages.references, 3, lru);
    return `${name}${steps.map(({ page, hit }) => `${page}${hit ? '' : '*'}`).join(' ')}  → ${pages.faults(steps)} 回`;
  }), '05-pages/replace');

  const order = [2, 0, 1, 2, 3, 2, 0, 4, 2, 0, 1, 3];
  const counts = range(1, 5).map((frames) => pages.faults(pages.replacePages(order, frames, true)));
  same([
    ...counts.map((count, index) => `枠 ${index + 1}: ${count} 回`),
    `8 回以下にできる最小の枠は ${counts.findIndex((count) => count <= 8) + 1}`,
  ], '05-pages/ex2');
});

test('06 lines・length: 届くたびの組み立て', () => {
  const visible = (value) => value.replaceAll('\n', '⏎');
  const sizes = [4, 4, 6];
  const lines = stream.assemble(stream.pack(['ねこ', 'いぬ'], 'line'), sizes, 'line');
  same([
    ...lines.flatMap(({ naive, done }, index) => [
      `${sizes[index]} バイト届く: 別々に読むと「${visible(naive)}」`,
      ...done.map((line) => `  1 行そろった: ${line}`),
    ]),
    `手元に残った分: ${lines.at(-1).pending.length} バイト`,
  ], '06-stream/lines');

  const byteCount = (value) => Buffer.byteLength(value);
  const letters = stream.assemble(stream.pack(['はい', '1\n2', 'またね'], 'length'), [3, 5, 7, 6], 'length');
  same(letters.flatMap(({ chunk, done, pending }) => {
    const held = pending.length + done.reduce((sum, body) => sum + 1 + byteCount(body), 0);
    return [
      `${chunk.length} バイト届く → 手元 ${held} バイト`,
      ...done.map((body) => `  1 通そろった: 「${visible(body)}」(${byteCount(body)} バイト)`),
    ];
  }), '06-stream/length');

  for (const mode of ['line', 'length']) {
    for (const size of range(1, 14)) {
      const steps = stream.arrivals({ mode, size });
      assert.deepEqual(steps.flatMap(({ done }) => done), stream.sampleMessages);
      assert.equal(steps.at(-1).pending.length, 0);
    }
  }
});

test('07 ordered・latest: 渡す順番と、使わない番号', () => {
  const parts = ['おはよ', 'うござ', 'います'];
  const arrivals = [0, 2, 1, 0].map((seq, at) => ({ seq, at }));
  const { handed, unused } = network.handOver(arrivals, 'ordered', 0);
  const sentence = handed.map(({ seq }) => parts[seq]).join('');
  assert.equal(`アプリが受け取った文: ${sentence}`, out('07-network/ordered').split('\n').at(-1));
  assert.deepEqual(unused, [0]);

  const newest = network.deliver({ rule: 'latest', lost: true, wait: 6 });
  let screen = 0;
  same(newest.arrivals.map(({ seq }) => {
    if (newest.unused.includes(seq)) return `${seq} 番 x=${seq * 10}: 古いので使わない`;
    screen = seq * 10;
    return `${seq} 番 x=${seq * 10}: 画面を x=${screen} にする`;
  }), '07-network/latest');

  for (const wait of range(4, 10)) {
    const plan = network.deliver({ rule: 'ordered', lost: true, wait });
    assert.deepEqual(plan.handed.map(({ seq }) => seq), range(1, 6));
    assert.ok(Math.max(...plan.handed.map(({ at }) => at)) <= network.ticks);
  }
});
