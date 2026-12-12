// ゲームプログラミングのパターンの図が使う計算(src/viz/game-patterns/model.ts)から、
// C# の例と同じ書式の文字を作り、code/game-patterns の .out と比べます。
// 図・本文・例が同じ数を見せていることを確かめるためのテストです。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as model from '../src/viz/game-patterns/model.ts';

const out = (file) => readFileSync(new URL(`../code/game-patterns/${file}`, import.meta.url), 'utf8')
  .replace(/\r\n?/g, '\n').replace(/\n$/, '');

test('loop.cs: 入力を見る → 進める → 描く の 5 周', () => {
  const lines = model.loopFrames().map(({ frame, key, position }) =>
    `${frame} 周目 ${model.drawTrack(position)}  (入力: ${key})`);
  assert.equal(lines.join('\n'), out('01-game-loop/loop.out'));
});

test('machines.cs と fixed-step.cs: 機械の速さと決まった刻み', () => {
  const naive = [['速い機械', model.fastFrameMs], ['遅い機械', model.slowFrameMs]].map(([name, ms]) => {
    const run = model.naiveRun(ms);
    return `${name}(1 周 ${ms} ミリ秒): ${run.draws} 周、${run.position} マス進んだ`;
  });
  assert.equal(naive.join('\n'), out('01-game-loop/machines.out'));
  const fixed = [['速い機械', model.fastFrameMs], ['遅い機械', model.slowFrameMs]].map(([name, ms]) => {
    const run = model.fixedRun(ms);
    return `${name}: 描いた ${run.draws} 回、進めた ${run.updates} 回、${run.position} マス`;
  });
  assert.equal(fixed.join('\n'), out('01-game-loop/fixed-step.out'));
});

test('hiccup.cs: 遅れを取り戻し、上限を超えた分は捨てる', () => {
  const lines = model.catchUp().flatMap(({ frame, ms, updates, dropped, position }) => [
    `${frame} 周目: ${ms} ミリ秒 → 進めた ${updates} 回、位置 ${position}`,
    ...(dropped ? [`  取り戻せない ${dropped} ミリ秒を捨てた`] : []),
  ]);
  assert.equal(lines.join('\n'), out('01-game-loop/hiccup.out'));
});

test('update-method.cs と one-loop.cs: 物ごとの Update', () => {
  const frames = model.updateCalls().filter((call) => call.name === '風船');
  assert.equal(frames.map(({ frame, heights }) =>
    `${frame} フレーム目:${heights.map(({ name, height }) => ` ${name} 高さ ${height}`).join('')}`).join('\n'),
  out('02-update-method/update-method.out'));
  assert.equal(model.forgottenLoop().map(({ frame, rocket, balloon }) =>
    `${frame} フレーム目: ロケット 高さ ${rocket}、風船 高さ ${balloon}`).join('\n'), out('02-update-method/one-loop.out'));
});

test('pending.cs と burst-crash.cs: 生まれた物と消える物を後でまとめる', () => {
  assert.equal(model.fireworks().map(({ frame, after }) =>
    `${frame} フレーム目:${after.length ? after.map((name) => ` ${name}`).join('') : ' (何もない)'}`).join('\n'),
  out('02-update-method/pending.out'));
  const crash = out('02-update-method/burst-crash.out').split('\n');
  assert.equal(crash.filter((line) => line.endsWith('個')).length, model.crashFrame - 1);
  assert.match(crash.at(-1), /^InvalidOperationException/);
});

test('order.cs: 並べる順番で煙の高さが変わる', () => {
  const last = (calls) => calls.at(-1);
  const first = last(model.orderRun(true));
  const second = last(model.orderRun(false));
  assert.equal([
    `ロケット → 煙: ロケット 高さ ${first.rocket} 煙 高さ ${first.smoke}`,
    `煙 → ロケット: 煙 高さ ${second.smoke} ロケット 高さ ${second.rocket}`,
  ].join('\n'), out('02-update-method/order.out'));
});

test('torn.cs と two-buffers.cs: 描きかけの画面と入れ替え', () => {
  const torn = model.partlyDrawn(model.readAfterRow);
  assert.equal(['描いている途中に見えた画面:', ...torn].join('\n'), out('03-double-buffer/torn.out'));
  assert.equal(['描いている途中に見えた画面:', ...model.arrowLeft, '入れ替えた後に見えた画面:', ...model.arrowRight].join('\n'),
    out('03-double-buffer/two-buffers.out'));
});

test('lamps-one-array.cs と lamps-two-arrays.cs: 電飾の列', () => {
  const inPlace = model.lampsInPlace().at(-1).lamps;
  const correct = model.lampStep(model.lampStart);
  assert.equal([`はじめ  ${model.drawLamps(model.lampStart)}`, `1 歩目  ${model.drawLamps(inPlace)}`,
    `正しくは ${model.drawLamps(correct)}`].join('\n'), out('03-double-buffer/lamps-one-array.out'));
  const history = model.lampHistory();
  assert.equal(history.map((lamps, step) => `${step ? `${step} 歩目` : 'はじめ'} ${model.drawLamps(lamps)}`).join('\n'),
    out('03-double-buffer/lamps-two-arrays.out'));
});
