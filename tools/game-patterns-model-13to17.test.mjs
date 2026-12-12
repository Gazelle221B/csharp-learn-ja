// ゲームプログラミングのパターン 第13〜17回の図が使う計算(src/viz/game-patterns/*-model.ts)から、
// C# の例と同じ書式の文字を作り、code/game-patterns の .out と比べます。
// 図・本文・例が同じ数を見せていることを確かめるためのテストです。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as flyweight from '../src/viz/game-patterns/flyweight-model.ts';
import * as pool from '../src/viz/game-patterns/object-pool-model.ts';
import * as locality from '../src/viz/game-patterns/data-locality-model.ts';
import * as dirty from '../src/viz/game-patterns/dirty-flag-model.ts';
import * as spatial from '../src/viz/game-patterns/spatial-partition-model.ts';

const out = (file) => readFileSync(new URL(`../code/game-patterns/${file}`, import.meta.url), 'utf8')
  .replace(/\r\n?/g, '\n').replace(/\n$/, '');

// ---- 第13回 フライウェイト ------------------------------------------------------------------------------

const tankLines = (shared) => {
  const { fish, pictures, letters, sameFirstTwo } = flyweight.tankCounts(80, 20, shared);
  return [`魚 ${fish} 匹(メダカ 80・金魚 20)`, `作った絵: ${pictures} 枚`, `絵の文字の合計: ${letters}`,
    `1 匹目と 2 匹目のメダカは同じ絵を指す: ${sameFirstTwo ? 'True' : 'False'}`];
};

test('copies.cs・shared.cs: 魚ごとの絵と、種類ごとに 1 枚の絵', () => {
  assert.equal(tankLines(false).join('\n'), out('13-flyweight/copies.out'));
  const swim = flyweight.swimTrace(flyweight.sharedSwimmers, 12, 3).map((line, i) => `${i + 1}: ${line}`);
  assert.equal([...tankLines(true), ...swim].join('\n'), out('13-flyweight/shared.out'));
});

test('shelf.cs・ex1.cs: 要るときに作り、同じ名前は作ってある物を返す', () => {
  const trace = flyweight.shelfTrace(flyweight.shelfOrder);
  const made = trace.at(-1).madeSoFar;
  assert.equal([`棚に頼んだ回数: ${trace.length}`, `作った種類: ${made.length}(${made.join('・')})`,
    `エビを作ったか: ${made.includes('エビ') ? 'True' : 'False'}`].join('\n'), out('13-flyweight/shelf.out'));
  const exercise = flyweight.shelfTrace(flyweight.exerciseOrder);
  assert.equal([`魚 ${exercise.length} 匹、棚に頼んだ回数 ${exercise.length}`, `作った種類: ${exercise.at(-1).madeSoFar.join('・')}`].join('\n'),
    out('13-flyweight/ex1.out'));
});

test('readonly.cs・ex2.cs: 分け合う種類は書き換えず、1 匹ずつの値は魚に持たせる', () => {
  const { open, own } = flyweight.paleTrace();
  const block = (title, fishes) => [title, ...fishes.map(({ name, color }, i) => `  ${i + 1} 匹目 ${name} ${color}`)];
  assert.equal([...block('分け合う種類の色を変えると', open), ...block('魚の値を変えると', own)].join('\n'), out('13-flyweight/readonly.out'));
  assert.equal(flyweight.swimTrace(flyweight.exerciseSwimmers, 10, 3).map((line, i) => `${i + 1}: ${line}`).join('\n'), out('13-flyweight/ex2.out'));
});

// ---- 第14回 オブジェクトプール ---------------------------------------------------------------------------

const frameLine = (frame, width, tail = '') => `${String(frame.frame).padStart(2)}: ${pool.drawLine(frame.xs, width)}${tail}`;

test('new-each.cs・pool.cs: 吹くたびに作る形と、棚から借りて返す形', () => {
  const each = pool.runMachine({ blows: pool.blows, life: pool.life, width: pool.width });
  assert.equal([...each.frames.map((frame) => frameLine(frame, pool.width, `  作った ${frame.made}`)),
    `作った玉: ${each.made} 個、同時に飛んでいたのは最大 ${each.most} 個`].join('\n'), out('14-object-pool/new-each.out'));
  const shelf = pool.runMachine({ blows: pool.blows, poolSize: 3, life: pool.life, width: pool.width });
  assert.equal([...shelf.frames.map((frame) => frameLine(frame, pool.width, `  作った ${frame.made}`)),
    `作った玉: ${shelf.made} 個(棚を作ったときの数だけ)`].join('\n'), out('14-object-pool/pool.out'));
  // 2 つの形は、同じ玉の並びを描く
  assert.deepEqual(shelf.frames.map((frame) => frame.xs), each.frames.map((frame) => frame.xs));
});

test('full.cs・ex2.cs: 空きがないときの 3 つの決め方', () => {
  const lines = pool.rules.flatMap((rule) => {
    const result = pool.fullRun(rule);
    return [pool.ruleNames[rule], ...result.frames.map((frame) => `  ${frame.frame}: ${pool.drawLine(frame.xs, pool.width)}`),
      `  作った ${result.made} 個、空きがなかった ${result.fullCount} 回`];
  });
  assert.equal(lines.join('\n'), out('14-object-pool/full.out'));
  const exercise = pool.runMachine({ blows: 'xxxxx', poolSize: 2, life: 3, width: 4, rule: 'oldest' });
  assert.equal([...exercise.frames.map((frame) => `${frame.frame}: ${pool.drawLine(frame.xs, 4)}`), `使い直した: ${exercise.fullCount} 回`].join('\n'),
    out('14-object-pool/ex2.out'));
});

test('forget.cs・ex1.cs: 返し忘れと、空きがないとき', () => {
  const leak = pool.runMachine({ blows: pool.blows, poolSize: 3, life: pool.life, width: pool.width, wind: [3, 6] });
  assert.equal([...leak.frames.map((frame) => frameLine(frame, pool.width, `  棚の空き ${frame.free}`)),
    `空きがなくて吹けなかった: ${leak.fullCount} 回`].join('\n'), out('14-object-pool/forget.out'));
  const exercise = pool.runMachine({ blows: 'xxxx.x', poolSize: 2, life: 3, width: 4 });
  assert.equal(exercise.frames.map((frame) => `${frame.frame}: ${pool.drawLine(frame.xs, 4)}${frame.full ? '  空きなし' : ''}`).join('\n'),
    out('14-object-pool/ex1.out'));
});

test('stale.cs: 借りた玉の色を戻し忘れると、前の色が残る', () => {
  const block = (title, trace) => [title, ...trace.map(({ frame, color, want }) => `  ${frame}: ${color}${color === want ? '' : `  ← ${want} のはず`}`)];
  assert.equal([...block('位置と年だけを戻す', pool.staleTrace(false)), ...block('色も戻す', pool.staleTrace(true))].join('\n'),
    out('14-object-pool/stale.out'));
});

// ---- 第15回 データの局所性 ------------------------------------------------------------------------------

test('pages.cs: 並んだ枠を順に読むと、取りに行く回数が少ない', () => {
  assert.equal([`並んだ 32 枠を順に読む: 取りに行った ${locality.readPlaces(1).trips} 回`,
    `8 枠おきに 32 枠を読む: 取りに行った ${locality.readPlaces(8).trips} 回`].join('\n'), out('15-data-locality/pages.out'));
});

test('rain.cs・columns.cs: class と struct の配列、値ごとの配列', () => {
  const byClass = locality.rain('class');
  const byStruct = locality.rain('struct');
  assert.equal([`class の Y:  ${byClass.ys.slice(0, 6).join(' ')} …`, `struct の Y: ${byStruct.ys.slice(0, 6).join(' ')} …`,
    `class の置き場:  ${byClass.layout}`, `struct の置き場: ${byStruct.layout}`,
    `3 フレームで取りに行った回数: class ${byClass.trips}、struct ${byStruct.trips}`].join('\n'), out('15-data-locality/rain.out'));
  const wide = locality.columns('wide');
  const narrow = locality.columns('narrow');
  assert.equal([`8 つの値の struct の Y: ${wide.ys.slice(0, 6).join(' ')} …`, `値ごとの配列の Y:      ${narrow.ys.slice(0, 6).join(' ')} …`,
    `3 フレームで取りに行った回数: 8 つの値の struct ${wide.trips}、値ごとの配列 ${narrow.trips}`].join('\n'), out('15-data-locality/columns.out'));
});

test('ex1.cs・ex2.cs: struct の配列に添字で書く、2 つのリストから同じ番号を取り除く', () => {
  assert.equal(locality.exerciseFall().map((ys, i) => `${i + 1}: ${ys.join(' ')}`).join('\n'), out('15-data-locality/ex1.out'));
  assert.equal(locality.exerciseRemove().map(({ ys, speeds }, i) => `${i + 1}: Y ${ys.join(' ')} / Speed ${speeds.join(' ')}`).join('\n'),
    out('15-data-locality/ex2.out'));
});

// ---- 第16回 ダーティフラグ ------------------------------------------------------------------------------

test('naive.cs・dirty.cs・ex1.cs: 並べ直す回数', () => {
  const trace = dirty.rankingTrace();
  const board = trace.map(({ frame, top }) => `${frame}: ${dirty.boardText(top)}`);
  const sum = (key) => trace.reduce((total, frame) => total + frame[key], 0);
  const changedFrames = trace.filter((frame) => frame.changes.length > 0).length;
  assert.equal([...board, `描くたびに並べ直す: ${sum('everyFrame')} 回(点数が変わったのは ${changedFrames} フレームだけ)`,
    `変わるたびに並べ直す: ${sum('everyChange')} 回(表を描くのは 1 フレームに 1 回)`].join('\n'), out('16-dirty-flag/naive.out'));
  assert.equal([...board, `並べ直した回数: ${sum('dirty')} 回`].join('\n'), out('16-dirty-flag/dirty.out'));
  const exercise = dirty.rankingTrace(dirty.exerciseNames, dirty.exerciseGains, 4);
  assert.equal([...exercise.map(({ frame, top }) => `${frame}: ${dirty.boardText(top)}`),
    `並べ直した回数: ${exercise.reduce((total, frame) => total + frame.dirty, 0)} 回`].join('\n'), out('16-dirty-flag/ex1.out'));
});

test('forgot.cs: 印を付け忘れると、古い並びのまま描く', () => {
  const [first, second, third] = dirty.forgotTrace();
  assert.equal([`1: ${first}`, `2: ${second}  ← きいろ 10 が先頭のはず`, `3: ${third}`].join('\n'), out('16-dirty-flag/forgot.out'));
});

test('parent.cs・spread.cs・ex2.cs: 親子の値と、印を広げる', () => {
  const lines = (trace, indent = '') => trace.map(({ frame, world }) => `${indent}${frame}: ${dirty.trainText(world)}`);
  const count = (trace) => trace.reduce((total, frame) => total + frame.computed.length, 0);
  const eager = dirty.trainTrace('eager');
  assert.equal([...lines(eager), `計算した回数: ${count(eager)} 回`].join('\n'), out('16-dirty-flag/parent.out'));
  const self = dirty.trainTrace('self');
  const spread = dirty.trainTrace('spread');
  assert.equal(['印を自分にだけ付ける', ...lines(self, '  '), `  計算した回数: ${count(self)} 回`,
    '印を子にも広げる', ...lines(spread, '  '), `  計算した回数: ${count(spread)} 回`].join('\n'), out('16-dirty-flag/spread.out'));
  // 印を広げると、すぐ計算する形と同じ位置になる
  assert.deepEqual(spread.map((frame) => frame.world), eager.map((frame) => frame.world));
  const balloon = dirty.trainTrace('spread', dirty.balloon, dirty.balloonMoves, 3);
  assert.equal(balloon.map(({ frame, world }) => `${frame}: ${dirty.trainText(world, dirty.balloon)}`).join('\n'), out('16-dirty-flag/ex2.out'));
});

// ---- 第17回 空間分割 ----------------------------------------------------------------------------------

const nearText = (list) => list.map(spatial.pointText).join(' ');

test('all.cs・grid.cs: 全部と比べる形と、区画で探す形は、同じハトを見つける', () => {
  const all = spatial.steps.map(({ x, y }, i) => {
    const { near, compared } = spatial.findAll(x, y);
    return `${i + 1}: 子ども (${x}, ${y})  近いハト ${nearText(near)}  比べた ${compared} 羽`;
  });
  assert.equal([...all, `比べた回数の合計: ${spatial.steps.length * spatial.pigeons.length}`].join('\n'), out('17-spatial-partition/all.out'));
  let total = 0;
  const grid = spatial.steps.map(({ x, y }, i) => {
    const query = spatial.findInGrid(x, y, 4);
    total += query.compared;
    assert.deepEqual(query.near, spatial.findAll(x, y).near);
    return `${i + 1}: 子ども (${x}, ${y})  近いハト ${nearText(query.near)}  調べた区画 ${query.cells.length}・比べた ${query.compared} 羽`;
  });
  assert.equal([...grid, `比べた回数の合計: ${total}`].join('\n'), out('17-spatial-partition/grid.out'));
});

test('edge.cs・size.cs: 自分の区画だけだと見落とす、区画の大きさ', () => {
  assert.equal(spatial.steps.map(({ x, y }, i) => {
    const own = spatial.findInOwnCell(x, y, 4);
    const missed = spatial.findInGrid(x, y, 4).near.filter((pigeon) => !own.includes(pigeon));
    return `${i + 1}: 子ども (${x}, ${y})  自分の区画だけ ${nearText(own)}  見落とし ${missed.length ? nearText(missed) : 'なし'}`;
  }).join('\n'), out('17-spatial-partition/edge.out'));
  assert.equal(spatial.sizes.map((size) => {
    const { cells, compared, found } = spatial.sizeTotals(size);
    return `区画の大きさ ${String(size).padStart(2)}: 調べた区画 ${String(cells).padStart(2)}・比べた ${String(compared).padStart(3)} 羽・見つけた ${found} 羽`;
  }).join('\n'), out('17-spatial-partition/size.out'));
});

test('move.cs: 歩いたハトの区画を移す', () => {
  const block = (title, update) => [title, ...spatial.walkTrace(update).map(({ frame, walker, cell, listCell, near }) =>
    `  ${frame}: ハト (${walker.x}, ${walker.y})  いる区画 ${spatial.cellText(cell)}・入っている一覧 ${spatial.cellText(listCell)}  近いハト ${near.length ? nearText(near) : 'なし'}`)];
  assert.equal([...block('区画を移さない', false), ...block('歩くたびに区画を移す', true)].join('\n'), out('17-spatial-partition/move.out'));
});

test('ex1.cs・ex2.cs: 区画に入れる、調べる区画の範囲', () => {
  const birds = spatial.pigeonsOf(spatial.square);
  const inCell = (cx, cy) => birds.filter((pigeon) => Math.floor(pigeon.x / 4) === cx && Math.floor(pigeon.y / 4) === cy);
  assert.equal([[0, 0], [1, 0], [0, 1], [1, 1]].map(([cx, cy]) => `区画 (${cx}, ${cy}): ${nearText(inCell(cx, cy))}`).join('\n'),
    out('17-spatial-partition/ex1.out'));
  assert.equal([{ x: 1, y: 1 }, { x: 4, y: 3 }, { x: 6, y: 6 }].map(({ x, y }) => {
    const query = spatial.findInGrid(x, y, 4, birds, 7);
    return `子ども (${x}, ${y}): 調べた区画 ${query.cells.length}  近いハト ${query.near.length ? nearText(query.near) : 'なし'}`;
  }).join('\n'), out('17-spatial-partition/ex2.out'));
});
