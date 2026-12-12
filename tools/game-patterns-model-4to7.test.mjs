// ゲームプログラミングのパターン 第4〜7回の図が使う計算(src/viz/game-patterns/*-model.ts)から、
// C# の例と同じ書式の文字を作り、code/game-patterns の .out と比べます。
// 図・本文・例が同じ数を見せていることを確かめるためのテストです。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as command from '../src/viz/game-patterns/command-model.ts';
import * as state from '../src/viz/game-patterns/state-model.ts';
import * as observer from '../src/viz/game-patterns/observer-model.ts';
import * as queue from '../src/viz/game-patterns/event-queue-model.ts';

const out = (file) => readFileSync(new URL(`../code/game-patterns/${file}`, import.meta.url), 'utf8')
  .replace(/\r\n?/g, '\n').replace(/\n$/, '');

// ---- 第4回 コマンド ------------------------------------------------------------------------------------

function bindingLines(hardwired) {
  const lines = [];
  let player = 0;
  for (const step of command.bindingTrace(hardwired)) {
    if (step.player !== player) {
      player = step.player;
      lines.push(player === 1 ? '1 人目(a・d・r・y で遊ぶ)' : `2 人目(j・l・u・i で${hardwired ? '遊びたい' : '遊ぶ'})`);
    }
    lines.push(`  ${step.key} → ${step.line ?? '割り当てがない'}`);
  }
  return lines.join('\n');
}

test('hardwired.cs と command.cs: キーと命令の割り当て', () => {
  assert.equal(bindingLines(true), out('04-command/hardwired.out'));
  assert.equal(bindingLines(false), out('04-command/command.out'));
});

test('robot.cs: 人とロボットが同じ種類の命令を出す', () => {
  assert.equal(command.robotTrace().map(({ frame, mine, robot }) => `${frame} フレーム目 人 ${mine}  ロボット ${robot}`).join('\n'),
    out('04-command/robot.out'));
});

test('undo-redo.cs と ex2.cs: 取り消しとやり直しの山', () => {
  const lines = (input) => command.undoTrace(input).map(({ key, line, done, undone }) =>
    `${key} → ${line}  した ${done.length} 個、取り消した ${undone.length} 個`).join('\n');
  assert.equal(lines(command.undoInput), out('04-command/undo-redo.out'));
  assert.equal(lines('rdzzxx'), out('04-command/ex2.out'));
});

test('replay.cs: 記録した命令を同じフレームに出し直す', () => {
  const { frames, record, played, replayed } = command.replayTrace();
  const lines = [`遊んだ花壇:   ${played}(命令 ${record.length} 個を記録)`,
    ...frames.filter(({ command: c }) => c).map(({ frame, replayed: line }) => `  ${frame} フレーム目 → ${line}`),
    `再生した花壇: ${replayed}`];
  assert.equal(lines.join('\n'), out('04-command/replay.out'));
});

// ---- 第5回 状態 ----------------------------------------------------------------------------------------

test('flags.cs と enum-switch.cs: 旗 2 本と enum', () => {
  assert.equal(state.flagsTrace().map(({ frame, key, flying, charging, battery, broken }) =>
    `${frame}: ${key} → 飛ぶ ${flying ? 'True' : 'False'}、充電 ${charging ? 'True' : 'False'}、電池 ${battery}${broken ? '  ⚠ 線をつないだまま飛んでいる' : ''}`).join('\n'),
  out('05-state/flags.out'));
  assert.equal(state.enumTrace().map(({ frame, key, state: s, battery }) => `${frame}: ${key} → ${s}、電池 ${battery}`).join('\n'),
    out('05-state/enum-switch.out'));
  assert.equal(state.enumTrace('cucul').map(({ frame, key, state: s, battery }) => `${frame}: ${key} → ${s}、電池 ${battery}`).join('\n'),
    out('05-state/ex1.out'));
});

const droneLines = (frames, name) => frames.flatMap(({ frame, key, state: s, battery, propeller, messages }) => [
  ...messages.map((message) => `   ${message}`),
  `${frame}: ${key} → ${name(s)}、電池 ${battery}、プロペラ ${propeller ? '回る' : '止まる'}`,
]).join('\n');

test('enum-grows.cs と state-pattern.cs: 入るとき・出るときの仕事', () => {
  assert.equal(droneLines(state.growTrace(), (s) => s), out('05-state/enum-grows.out'));
  assert.equal(droneLines(state.patternTrace(), (s) => state.stateNames[s]), out('05-state/state-pattern.out'));
  assert.equal(droneLines(state.patternTrace('c...cu'), (s) => state.stateNames[s]), out('05-state/ex2.out'));
});

// ---- 第6回 観察者 --------------------------------------------------------------------------------------

test('direct.cs と observer.cs: 一覧の順に呼ぶ', () => {
  for (const [withContest, file] of [[false, 'direct'], [true, 'observer']]) {
    const { steps, contest } = observer.notifyTrace(withContest);
    const lines = steps.flatMap(({ fish, calls }) => [observer.caughtLine(fish), ...calls.flatMap(({ line }) => (line ? [line] : []))]);
    lines.push(`大会の記録: ${withContest ? contest : 0} 匹`);
    assert.equal(lines.join('\n'), out(`06-observer/${file}.out`));
  }
});

test('lapsed.cs: 解除を忘れた大会が呼ばれ続ける', () => {
  assert.equal(observer.lapsedTrace().flatMap(({ lines }) => lines).join('\n'), out('06-observer/lapsed.out'));
});

test('during.cs: 通知の中で解除する', () => {
  const steps = observer.duringTrace();
  const lines = ['List と foreach の竿', ...steps[0].lines, 'event の竿', ...steps.slice(1).flatMap(({ lines: l }) => l)];
  assert.equal(lines.join('\n'), out('06-observer/during.out'));
});

// ---- 第7回 イベントキュー ------------------------------------------------------------------------------

test('immediate.cs・queue.cs・merge.cs と演習: 積んで、上限つきで出す', () => {
  const immediate = queue.queueTrace({ max: Infinity }).flatMap(({ frame, shown }) => [
    `${frame} フレーム目`, ...shown.map((notice) => `  画面: ${notice.text}`), `  → このフレームに ${shown.length} 個`]);
  assert.equal(immediate.join('\n'), out('07-event-queue/immediate.out'));
  const lines = (options) => queue.queueTrace(options).flatMap(({ frame, shown, waiting }) => [
    `${frame} フレーム目`, ...shown.map((notice) => `  画面: ${queue.noticeLabel(notice)}`),
    `  → このフレームに ${shown.length} 個、待っている ${waiting.length} 個`]).join('\n');
  assert.equal(lines({}), out('07-event-queue/queue.out'));
  assert.equal(lines({ merge: true }), out('07-event-queue/merge.out'));
  assert.equal(lines({ max: 3 }), out('07-event-queue/ex1.out'));
  assert.equal(lines({ merge: true, max: 1, frames: ['cct', 'c', ''] }), out('07-event-queue/ex2.out'));
});

test('chain.cs: 処理の中で積まれた物は、次のフレームへ回す', () => {
  const lines = ['空になるまで取り出すと', ...queue.chainUntilEmpty().map((text) => `  画面: ${text}`),
    `  …1 フレームが終わらない(${queue.chainLimit} 個で打ち切り)`, 'フレームの初めに積まれていた数だけ取り出すと',
    ...queue.chainPerFrame().flatMap(({ frame, shown, waiting }) => [
      ...shown.map((text) => `  画面: ${text}`), `  ${frame} フレーム目が終わった(待っている ${waiting.length} 個)`])];
  assert.equal(lines.join('\n'), out('07-event-queue/chain.out'));
});
