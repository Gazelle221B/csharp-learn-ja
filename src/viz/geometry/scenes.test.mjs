import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { delta, scenes, wrap } from './scenes.ts';

test('各回のスライダーの範囲全体で図と二行の説明が得られる', () => {
  const pages = new URL('../../content/docs/geometry/', import.meta.url);
  const used = new Set();
  for (const file of readdirSync(pages).filter((name) => /^0[1-7]-.*\.mdx$/.test(name))) {
    const page = readFileSync(new URL(file, pages), 'utf8');
    for (const [tag, kind] of page.matchAll(/<Plot kind="(\w+)"[^>]*\/>/g)) {
      const {
        min,
        max,
        start,
        step = 1,
      } = Object.fromEntries(
        Array.from(tag.matchAll(/(min|max|start|step)=\{([-.\d]+)\}/g), ([, key, value]) => [
          key,
          Number(value),
        ]),
      );
      assert.ok(min <= start && start <= max && step > 0, kind);
      assert.equal(typeof scenes[kind], 'function', kind);
      used.add(kind);
      const frames = new Set();
      for (let i = 0; i <= Math.round((max - min) / step); i++) {
        const value = min + i * step;
        const { svg, first, second } = scenes[kind](value);
        assert.match(svg, /<(line|circle|rect|path) /, kind);
        assert.ok(first && second, kind);
        assert.doesNotMatch(svg + first + second, /NaN|Infinity|undefined/, kind);
        const circles = svg.matchAll(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="([\d.]+)"/g);
        for (const [, cx, cy, radius] of circles) {
          const x = Number(cx),
            y = Number(cy),
            r = Number(radius);
          assert.ok(x >= r && y >= r && x + r <= 300 && y + r <= 240, kind + ' ' + value);
        }
        frames.add(svg);
      }
      assert.ok(frames.size > 1, kind);
    }
  }
  assert.deepEqual([...used].sort(), Object.keys(scenes).sort());
});

test('到着とゼロベクトル', () => {
  assert.match(scenes.unit(0).second, /向きは決まらない/);
  assert.equal(scenes.stops(3).second, scenes.stops(4).second);
  assert.match(scenes.stops(1).second, /2.4, 3.2/);
});

test('前後・投影・視野', () => {
  assert.match(scenes.front(-1).second, /後ろ/);
  assert.match(scenes.front(0).second, /真横/);
  assert.match(scenes.shadow(3).first, /1.56, 2.08/);
  assert.match(scenes.residual(2.6).second, /内積 0$/);
  assert.match(scenes.cone(2).second, /外/);
  assert.match(scenes.cone(3).second, /中/);
});

test('左右、外積の符号とゼロ', () => {
  assert.match(scenes.side(0).second, /右/);
  assert.match(scenes.side(1).second, /線上/);
  assert.match(scenes.side(2).second, /左/);
  assert.match(scenes.swap(1).first, /−6/);
  assert.match(scenes.normal(2).first, /0, -2, 4/);
  assert.match(scenes.tilted(0).second, /面なし/);
});

test('行きと帰りで原点と二本の基底を確かめる', () => {
  assert.match(scenes.stages(3).second, /3, 5/);
  assert.match(scenes.basis(2).second, /3, 5/);
  assert.match(scenes.reverse(3).second, /2, 1/);
  assert.match(scenes.grid(7).second, /1, -1/);
});

test('最短角は半周の同点時に負を選び、一周のずれで変わらない', () => {
  assert.equal(delta(350, 10), 20);
  assert.equal(delta(10, 350), -20);
  assert.equal(delta(0, 180), -180);
  for (let a = -720; a <= 720; a++) {
    const d = delta(350, a);
    assert.ok(-180 <= d && d < 180);
    assert.equal(wrap(350 + d), wrap(a));
  }
  assert.match(scenes.halfway(2).second, /0°$/);
  assert.match(scenes.halfAngle(90).second, /0.71, 0.71/);
});

test('箱の端、角、移動の途中', () => {
  assert.match(scenes.boxes(4).second, /接触/);
  assert.match(scenes.boxes(5).second, /隙間/);
  assert.match(scenes.corner(5).second, /離れる/);
  assert.match(scenes.corner(2).second, /接触/);
  assert.match(scenes.sweep(3).second, /触れている/);
  assert.match(scenes.sampling(3).second, /0 個/);
});

test('画面の原点、端、カメラを移動した再挑戦', () => {
  assert.match(scenes.height(1).second, /220, 60/);
  assert.match(scenes.depth(0).second, /除外/);
  assert.match(scenes.border(-4).second, /範囲内/);
  assert.match(scenes.border(4).second, /範囲外/);
  assert.deepEqual(
    [1, 3, 5, 7].map((z) => scenes.lamps(z).second),
    ['採用 D', '採用 B', '採用 A', '採用 なし'],
  );
});
