import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { labs } from './labs.ts';
import { trace } from './trace.ts';

const out = name => readFileSync(new URL('../../../code/shared-worlds/' + name + '.out',
  import.meta.url), 'utf8').trim().split(/\r?\n/);
const cells = (frame, i) => frame.rows[i].cells;
const range = n => Array.from({length: n}, (_, i) => i);

test('通知の長さ欄、全分割位置の件数と保留バイト', () => {
  const pack = out('01-framing/pack');
  for (const i of range(3)) {
    const f = labs.header(i);
    assert.equal([...cells(f, 2), ...cells(f, 1)].join(' '), pack[i].split(' → ')[1]);
  }
  const split = out('01-framing/split');
  for (const i of range(13)) {
    const f = labs.cut(i);
    const used = i < 7 ? 0 : i < 12 ? 7 : 12;
    assert.deepEqual(cells(f, 3), ['消費 ' + used, '保留 ' + (i - used), '未着 ' + (12 - i)]);
    assert.deepEqual(cells(f, 2), i < 7 ? ['まだなし'] : i < 12 ? ['青'] : ['青', 'A']);
    assert.equal(split[i], i + ' → 青/A 残り0');
  }
});

test('配布時の名簿、宛先別に進む番号、逆順と重複', () => {
  const audience = out('02-delivery/audience');
  for (const i of range(4)) {
    const f = labs.target(i);
    const selected = f.rows[1].marked.map(j => cells(f, 1)[j]);
    assert.equal(selected.join('・') || 'なし', audience[i].split(' → ')[1]);
  }
  assert.deepEqual(cells(labs.mail(3), 2), ['西 3', '北 1']);
  assert.deepEqual(cells(labs.mail(6), 1), ['○','○','○','×','○','×']);
  assert.deepEqual(cells(labs.mail(6), 3), ['青','赤']);
});

test('途中参加は最後の色を変えず、音が鳴った位置だけが効く', () => {
  assert.deepEqual(range(6).map(i => cells(labs.join(i), 3)),
    [3,3,2,2,1,0].map(n => ['照明 青', '音 ' + n + '回']));
  assert.deepEqual(cells(labs.repeat(2), 3), ['閉','開']);
  assert.deepEqual(cells(labs.repeat(3), 3), ['開','開']);
});

test('先着を変えると確定した色が変わり、退室後は残った先頭が担当', () => {
  assert.deepEqual(cells(labs.race(0), 3), ['東 赤', '西 赤']);
  assert.deepEqual(cells(labs.race(1), 3), ['東 青', '西 青']);
  assert.deepEqual(range(4).map(i => labs.leave(i).reading),
    ['東','東','北','なし'].map(s => '現在の担当は ' + s + '。'));
});

test('差分の基準、初回を含むバイト数を C# の出力と照合', () => {
  assert.deepEqual(range(3).map(i => cells(labs.base(i), 2)[1]), ['全体','差分','全体']);
  assert.deepEqual([1,3,5].map(n => n + '回で ' + labs.cost(n).rows[3].length + ' バイト節約'),
    out('05-snapshot/ex1'));
});

test('西だけが遅れ、北の参加後に読み直す。版・色・ページの不一致を区別', () => {
  assert.deepEqual(cells(labs.room(3), 1), ['2 赤 1', '1 青 1', '2 赤 1']);
  assert.deepEqual(cells(labs.room(4), 3), ['版 3 の全体']);
  assert.deepEqual(cells(labs.room(5), 1), Array(3).fill('3 赤 2'));
  assert.deepEqual(range(4).map(i => labs.match(i).rows[2].marked), [[],[1],[0],[2]]);
});

test('各回の段階図で、次に読む値が順に開き、全行がつながる', () => {
  const dir = new URL('../../content/docs/shared-worlds/', import.meta.url);
  const pages = readdirSync(dir).filter(s => /^0[1-6]-.*\.mdx$/.test(s));
  assert.equal(pages.length, 6);
  for (const file of pages) {
    const page = readFileSync(new URL(file, dir), 'utf8');
    const traces = [...page.matchAll(/props=\{trace\("([^"]+)", "([^"]+)", \[\n([\s\S]*?)\n\]\)\}/g)];
    assert.equal(traces.length, page.match(/<Viz id="step-diagram"/g).length);
    for (const [, title, summary, data] of traces) {
      const lines = data.split('\n').map(line => JSON.parse(line.trim().replace(/,$/, '')));
      const {rows, steps, edges} = trace(title, summary, lines);
      assert.equal(rows.length, steps.length);
      for (const [i, band] of rows.entries()) {
        for (const node of band) {
          assert.ok(node.label && node.detail, title);
          assert.ok(steps[i].active.includes(node.id));
          if (i) {
            assert.ok(edges.some(([,to]) => to === node.id));
            assert.equal(steps[i - 1].values[node.id], '…');
          }
          assert.equal(steps[i].values[node.id], undefined);
        }
      }
    }
  }
});
