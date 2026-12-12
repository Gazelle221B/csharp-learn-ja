// ゲームプログラミングのパターン 第16回(ダーティフラグ)の図です。
// 数はすべて dirty-flag-model.ts で、ページの C# の例(code/game-patterns/16-dirty-flag)と同じ手順で求めます。
//   ranking  naive.cs(mode: naive)と dirty.cs(省略)の順位表を 1 フレームずつ。mode: forgot で forgot.cs、mode: exercise で ex1.cs
//   train    parent.cs(mode: eager)と spread.cs(mode: self・spread)の列車を 1 フレームずつ。mode: exercise で ex2.cs の気球
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, badge, box, chips, el, kindOf, list, root, row } from './gp-lib';
import {
  balloon, balloonMoves, boardText, exerciseGains, exerciseNames, forgotTrace, rankingTrace, train, trainFrames, trainMoves,
  trainText, trainTrace, type RankingFrame, type TrainMode, type TrainNode,
} from './dirty-flag-model';

const kinds = ['ranking', 'train'] as const;
type Kind = (typeof kinds)[number];

// ---- ranking -----------------------------------------------------------------------------------------

type RankingMode = 'naive' | 'dirty' | 'exercise';

function rankingData(mode: RankingMode) {
  return mode === 'exercise' ? rankingTrace(exerciseNames, exerciseGains, 4) : rankingTrace();
}

const sumUntil = (trace: RankingFrame[], index: number, key: 'everyFrame' | 'everyChange' | 'dirty') =>
  trace.slice(0, index).reduce((total, frame) => total + frame[key], 0);

function rankingNotes(mode: RankingMode) {
  const trace = rankingData(mode);
  const first = mode === 'naive'
    ? '順位表は、点数の大きい順に上から 3 人を描きます。並べ直す時を 2 つ比べます。描くたびに並べ直す形と、点数が変わるたびに並べ直す形です。'
    : '点数が変わったら印 dirty を付けるだけにして、描くときに印があれば並べ直し、印を消します。';
  return [first, ...trace.map((frame) => {
    const change = frame.changes.length
      ? `${frame.changes.map((gain) => `${gain.name} +${gain.points}`).join('・')}。${mode === 'naive' ? '' : '印を付けました。'}`
      : '点数は変わりません。';
    const how = mode === 'naive'
      ? `描くたびに並べ直す形は 1 回、変わるたびに並べ直す形は ${frame.everyChange} 回並べ直しました。`
      : frame.wasDirty ? '描く前に印があったので、並べ直して印を消しました。' : '印がないので、前に並べた順をそのまま使いました。';
    return `${frame.frame} フレーム目: ${change}${how}表は ${boardText(frame.top)}。`;
  }), mode === 'naive'
    ? `${trace.length} フレームで、描くたびに並べ直す形は ${sumUntil(trace, trace.length, 'everyFrame')} 回、変わるたびに並べ直す形は ${sumUntil(trace, trace.length, 'everyChange')} 回並べ直しました。`
    : `${trace.length} フレームで、並べ直したのは ${sumUntil(trace, trace.length, 'dirty')} 回です。点数が変わったフレームだけです。`];
}

function renderRanking(stage: HTMLElement, index: number, mode: RankingMode) {
  const view = root(stage);
  const trace = rankingData(mode);
  const at = Math.min(index, trace.length);
  const frame = at > 0 ? trace[at - 1] : undefined;
  const players = (mode === 'exercise' ? exerciseNames : ['あお', 'あか', 'きいろ', 'みどり', 'しろ']).map((name) => {
    const gained = trace.slice(0, at).flatMap((item) => item.changes).filter((gain) => gain.name === name).reduce((total, gain) => total + gain.points, 0);
    return { name, score: gained, changed: !!frame?.changes.some((gain) => gain.name === name) && index <= trace.length };
  });
  const scores = box('点数', { sub: '名前の順' });
  scores.append(list(players.map((player) => ({ text: `${player.name} ${player.score}`, active: player.changed })), '点数'));
  const board = box('順位表(上から 3 人)', { tone: 'value', active: !!frame && (mode === 'naive' || frame.wasDirty) && index <= trace.length });
  board.append(frame ? list(frame.top.map((player, i) => ({ text: `${i + 1} 位 ${player.name} ${player.score}` })), '順位表') : el('div', 'gpv-sub', '(まだ描いていない)'));
  if (mode === 'naive') {
    view.append(row(scores, board));
    view.append(chips(
      badge(`描くたび: ${sumUntil(trace, at, 'everyFrame')} 回`, 'warning'),
      badge(`変わるたび: ${sumUntil(trace, at, 'everyChange')} 回`, 'warning'),
      badge(index > trace.length ? `${trace.length} フレームの合計` : frame ? `${frame.frame} フレーム目` : 'はじめ', 'accent'),
    ));
    return;
  }
  const flag = box('印 dirty', { tone: frame?.wasDirty && index <= trace.length ? 'warning' : undefined, sub: frame ? '描く前' : 'はじめは付いている' });
  flag.append(el('div', 'gpv-big', !frame || (frame.wasDirty && index <= trace.length) ? 'true → 並べ直す' : 'false → そのまま'));
  view.append(row(scores, flag, board));
  view.append(chips(
    badge(`並べ直した ${sumUntil(trace, at, 'dirty')} 回`, 'value'),
    badge(index > trace.length ? `${trace.length} フレームの合計` : frame ? `${frame.frame} フレーム目` : 'はじめ', 'accent'),
  ));
}

// ---- forgot ------------------------------------------------------------------------------------------

const forgotSteps = [
  { change: 'AddScore で あお +3・あか +5', marked: true, scores: [3, 5, 0] },
  { change: 'GiveBonus で きいろ +10', marked: false, scores: [3, 5, 10] },
  { change: 'AddScore で あお +1', marked: true, scores: [4, 5, 10] },
];

function forgotNotes() {
  const boards = forgotTrace();
  return [
    '点数を増やす道が 2 つあります。AddScore は印を付けますが、後から足した GiveBonus は印を付け忘れました。',
    ...forgotSteps.map((step, i) => `${i + 1} 回目に描く前: ${step.change}。${step.marked ? '印が付いたので、並べ直しました。' : '印が付かないので、前の並びのまま描きました。きいろ 10 が先頭のはずです。'}表は ${boards[i]}。`),
  ];
}

function renderForgot(stage: HTMLElement, index: number) {
  const view = root(stage);
  const boards = forgotTrace();
  const step = index > 0 ? forgotSteps[index - 1] : undefined;
  const scores = box('点数', { sub: step?.change ?? 'はじめ', active: !!step });
  scores.append(list(['あお', 'あか', 'きいろ'].map((name, i) => ({ text: `${name} ${step?.scores[i] ?? 0}` })), '点数'));
  const flag = box('印 dirty', { tone: step && !step.marked ? 'warning' : undefined });
  flag.append(el('div', 'gpv-big', step ? (step.marked ? 'true → 並べ直す' : 'false → そのまま') : '—'));
  const board = box('順位表', { tone: step && !step.marked ? 'warning' : 'value' });
  board.append(step ? el('div', 'gpv-big', boards[index - 1]!.split('・').join('\n')) : el('div', 'gpv-sub', '(まだ描いていない)'));
  board.lastElementChild!.classList.add('gpv-pic');
  view.append(row(scores, flag, board));
  view.append(chips(...boards.map((_, i) => badge(`${i + 1} 回目`, i === index - 1 ? (forgotSteps[i]!.marked ? 'accent' : 'warning') : 'neutral'))));
}

// ---- train -------------------------------------------------------------------------------------------

function trainSetup(exercise: boolean) {
  return exercise ? { nodes: balloon, moves: balloonMoves, frames: 3 } : { nodes: train, moves: trainMoves, frames: trainFrames };
}

const modeIntro: Record<TrainMode, string> = {
  eager: '列車は、機関車・客車・旗が親子につながります。客車の位置は機関車からのずれ、旗の位置は客車からのずれ(LocalX)で持ちます。画面の位置 WorldX は、親の WorldX にずれを足した値です。ずれを変えるたびに、その物と子の WorldX をすぐ計算し直します。',
  self: 'ずれを変えたら、その物にだけ印を付けます。WorldX を読むときに印があれば、計算し直して印を消します。',
  spread: 'ずれを変えたら、その物と、子・孫にも印を付けます。WorldX を読むときに印があれば、計算し直して印を消します。',
};

function trainNotes(mode: TrainMode, exercise: boolean) {
  const { nodes, moves, frames } = trainSetup(exercise);
  const trace = trainTrace(mode, nodes, moves, frames);
  let total = 0;
  return [
    exercise ? '気球・かご・人が親子につながります。かごの位置は気球からのずれ、人の位置はかごからのずれで持ちます。ずれを変えたら、その物と子・孫に印を付けます。' : modeIntro[mode],
    ...trace.map((frame) => {
      total += frame.computed.length;
      const moved = frame.moves.length ? `${frame.moves.map((move) => `${move.note}(${nodes[move.node]!.name} ${move.delta > 0 ? '+' : ''}${move.delta})`).join('、')}。` : '何も動きません。';
      const computed = frame.computed.length ? `計算したのは ${frame.computed.map((i) => nodes[i]!.name).join('・')} の ${frame.computed.length} 回。` : '計算はしませんでした。';
      return `${frame.frame} フレーム目: ${moved}${computed}描いた位置は ${trainText(frame.world, nodes)}。ここまでで ${total} 回。`;
    }),
  ];
}

function renderTrain(stage: HTMLElement, index: number, mode: TrainMode, exercise: boolean) {
  const view = root(stage);
  const { nodes, moves, frames } = trainSetup(exercise);
  const trace = trainTrace(mode, nodes, moves, frames);
  const frame = index > 0 ? trace[index - 1] : undefined;
  const local = nodes.map((node, i) => node.localX + moves.filter((move) => move.frame <= index && move.node === i).reduce((total, move) => total + move.delta, 0));
  const correct = trainTrace('eager', nodes, moves, frames);
  const boxes = nodes.map((node: TrainNode, i) => {
    const stale = !!frame && frame.world[i] !== correct[index - 1]!.world[i];
    const item = box(node.name, {
      active: !!frame?.computed.includes(i),
      tone: stale ? 'warning' : frame?.dirty[i] ? 'value' : undefined,
      sub: node.parent === null ? '親なし' : `親 ${nodes[node.parent]!.name}`,
    });
    item.append(list([
      { text: `LocalX ${local[i]}`, active: !!frame?.moves.some((move) => move.node === i) },
      { text: `WorldX ${frame ? frame.world[i] : '—'}${stale ? `(本当は ${correct[index - 1]!.world[i]})` : ''}`, tone: stale ? 'warning' : undefined },
      ...(mode === 'eager' ? [] : [{ text: `描く前の印 ${frame?.dirty[i] ? 'あり' : 'なし'}`, tone: frame?.dirty[i] ? 'value' as const : 'muted' as const }]),
    ], `${node.name} の値`));
    return item;
  });
  view.append(row(...boxes));
  view.append(arrow(frame ? (frame.computed.length ? `計算した: ${frame.computed.map((i) => nodes[i]!.name).join(' → ')}` : '計算しなかった') : '↑ 親の WorldX + 自分の LocalX'));
  const total = trace.slice(0, index).reduce((sum, item) => sum + item.computed.length, 0);
  view.append(chips(badge(`計算した ${total} 回`, 'value'), badge(frame ? `${frame.frame} フレーム目` : 'はじめ', 'accent')));
}

// ---- module ------------------------------------------------------------------------------------------

const titles: Record<Kind, string> = {
  ranking: '順位表を並べ直す時',
  train: '親子の位置と印',
};

export default {
  title: 'ダーティフラグの図',
  summary: '順位表を並べ直す回数を、描くたび・変わるたび・印を付けて描くときの 3 つで比べます。印の付け忘れと、親子につながった列車の位置に印を広げる様子も、ページの C# の例と同じ値で 1 フレームずつ確かめます。',
  mount(host, ctx, props = {}) {
    const kind = kindOf(kinds, props.kind, 'ranking');
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    switch (kind) {
      case 'ranking': {
        if (props.mode === 'forgot') {
          notes = forgotNotes;
          render = renderForgot;
          break;
        }
        const mode = kindOf(['naive', 'dirty', 'exercise'] as const, props.mode, 'dirty');
        notes = () => rankingNotes(mode);
        render = (stage, step) => renderRanking(stage, step, mode);
        break;
      }
      case 'train': {
        const exercise = props.mode === 'exercise';
        const mode = exercise ? 'spread' : kindOf(['eager', 'self', 'spread'] as const, props.mode, 'eager');
        notes = () => trainNotes(mode, exercise);
        render = (stage, step) => renderTrain(stage, step, mode, exercise);
        break;
      }
    }
    const summary = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    const title = typeof props.title === 'string' ? props.title : titles[kind];
    return mountPlayer(host, ctx, { title, summary, steps: notes, render });
  },
} satisfies VizModule;
