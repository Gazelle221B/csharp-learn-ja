import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { views } from './views.ts';
import { flow } from './flow.ts';

const pages = new URL('../../content/docs/simulation/', import.meta.url);
const lessons = readdirSync(pages).filter((file) => /^0[1-7]-.*\.mdx$/.test(file));
const used = new Set();
for (const file of lessons) {
  const page = readFileSync(new URL(file, pages), 'utf8');
  for (const [tag, kind] of page.matchAll(/<Bench kind="(\w+)"[^>]*\/>/g)) {
    used.add(kind);
    test(file + ' / ' + kind + ' の操作範囲と読み上げ', () => {
      const params = Object.fromEntries(
        Array.from(tag.matchAll(/(min|max|start|step)=\{(-?\d+)\}/g), ([, key, value]) => [
          key,
          Number(value),
        ]),
      );
      const { min, max, start, step = 1 } = params;
      assert.ok(min <= start && start <= max && step > 0);
      assert.equal((start - min) % step, 0);
      const frames = new Set();
      for (let x = min; x <= max; x += step) {
        const { svg, alt, reading } = views[kind](x);
        assert.match(svg, /<(rect|circle) /);
        assert.doesNotMatch(svg + alt + reading, /undefined|NaN|Infinity/);
        assert.ok(alt && reading);
        frames.add(svg);
      }
      assert.ok(frames.size > 1);
    });
  }
}

test('すべての操作図が本文から使われる', () => {
  assert.equal(lessons.length, 7);
  assert.deepEqual([...used].sort(), Object.keys(views).sort());
});

test('流れの図では分岐、左右の比較、合流を区別する', () => {
  const cell = ['標本', '値'];
  const d = flow('入力から二つの値を比べる', [[cell], [cell, cell], [cell, cell], [cell]]);
  assert.deepEqual(d.edges, [
    ['0-0', '1-0'],
    ['0-0', '1-1'],
    ['1-0', '2-0'],
    ['1-1', '2-1'],
    ['2-0', '3-0'],
    ['2-1', '3-0'],
  ]);
  assert.equal(d.rows.at(-1)[0].tone, 'value');
});

test('標本の間隔、欠測、開始の違い', () => {
  assert.match(views.interval(2).reading, /20 ms は予定の 2 区間/);
  assert.equal(views.missing(2).reading, views.missing(3).reading);
  assert.match(views.missing(5).reading, /12 ÷ 4 件。平均は 3/);
  assert.match(views.stride(2).reading, /2、2、2/);
  assert.match(views.phase(1).reading, /毎回 8/);
  assert.match(views.lost(1).reading, /内側は 0 点/);
});

test('二乗平均、点灯と消灯の履歴、平滑化の遅れ', () => {
  assert.match(views.cancel(3).reading, /二乗平均は 9/);
  for (const [i, value] of [5, 2.75, 0.5].entries())
    assert.ok(views.window(i).reading.endsWith('= ' + value + '。'));
  assert.match(views.lamp(3).reading, /1 回/);
  assert.match(views.lamp(4).reading, /2 回/);
  assert.match(views.smooth(1).reading, /点灯は番号 2/);
  assert.match(views.smooth(3).reading, /点灯は番号 3/);
  assert.match(views.peak(2).reading, /最大は 3/);
});

test('目盛りの原点と向き、倍率、片側だけ動かす検算', () => {
  assert.match(views.home(30).alt, /そろえる -10 度/);
  assert.match(views.mirror(90).reading, /反転して 10 度/);
  assert.match(views.scale(90).alt, /羽 20 度/);
  assert.match(views.axes(2).alt, /右旋回 0 度。.*上げる向き 20 度/);
  assert.match(views.witness(95).reading, /見本 = -20 度/);
  assert.match(views.witness(105).reading, /見本 = 20 度/);
});

test('時刻を合わせ、重複と未来を除いてから区間内を再生する', () => {
  assert.match(views.clocks(100).reading, /先頭は 0 ms/);
  assert.match(views.fresh(2).reading, /保留。表示は 20 ms/);
  assert.match(views.fresh(4).reading, /保留。表示は 40 ms/);
  assert.match(views.age(30).reading, /2 件/);
  assert.match(views.blend(25).reading, /25%.*30 度/);
  assert.match(views.seek(20).reading, /20 度。.*0〜20/);
  assert.match(views.seek(30).reading, /40 度。.*20〜40/);
});

test('画像の列の折り返し、画素と色の順、正規化', () => {
  assert.match(views.pixel(3).reading, /行 1 .*列 0 .*赤は 51/);
  assert.match(views.flip(1).reading, /番号 1 は 4/);
  assert.match(views.planes(4).reading, /緑1 .*4 から 3 .*51/);
  assert.match(views.normalize(204).reading, /= 0.8。.* 0 です/);
  assert.match(views.colors(3).reading, /3 は並べ替え後の 5。.* 1 です/);
});

test('重みと得点の積み上げ、境目、回帰の誤差', () => {
  assert.match(views.terms(2).reading, /得点は 1.3/);
  assert.match(views.weight(0).reading, /合計は 1.7/);
  assert.match(views.classify(10).reading, /2 枚/);
  assert.match(views.classify(11).reading, /1 枚/);
  assert.match(views.angle(5).reading, /予測は 10 度/);
  assert.match(views.train(40).reading, /合計は 0 度/);
});

test('混同の向き、明るさの変化、調整と別室での結果', () => {
  assert.match(views.cases(1).reading, /見逃し/);
  assert.match(views.cases(2).reading, /誤検出/);
  assert.match(views.matrix(10).reading, /正解 4 枚、見逃し 1 枚、誤検出 1 枚/);
  assert.match(views.matrix(12).reading, /見逃し 2 枚、誤検出 0 枚/);
  assert.match(views.shift(2).reading, /見逃しは 2 枚/);
  assert.match(views.tune(9).reading, /4 \/ 4/);
  assert.match(views.rooms(2).reading, /0.9 から 1.1 .*変わりました/);
});

test('機器の原点と頭の位置を分け、左右どちらのずれでも目標に着く', () => {
  const results = [];
  for (let offset = -40; offset <= 40; offset += 10) {
    const { alt, svg } = views.origin(offset);
    assert.ok(alt.includes(`原点は 300、頭は ${300 + offset} cm`));
    assert.ok(alt.includes(`原点は ${300 - offset}、頭は 300 cm`));
    assert.deepEqual(Array.from(svg.matchAll(/<circle cx="(\d+)"/g), (m) => Number(m[1])), [150 + 2 * offset, 150]);
  }
  for (const offset of [0, 40, -20]) {
    const match = views.origin(offset).alt.match(/合わせる。原点は (\d+)、頭は (\d+) cm/);
    results.push(`ずれ ${offset} → 原点 ${match[1]}、頭 ${match[2]}`);
  }
  const expected = readFileSync(new URL('../../../code/simulation/03-frames/origin.out', import.meta.url), 'utf8');
  assert.equal(results.join('\n'), expected.trim().replaceAll('\r\n', '\n'));
});
