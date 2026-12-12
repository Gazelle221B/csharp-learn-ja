// ゲームプログラミングのパターン 第1回(ゲームループ)の図です。
// 数はすべて model.ts で、ページの C# の例(code/game-patterns/01-game-loop)と同じ手順で求めます。
//   cycle      loop.cs の 1 周(入力を見る → 状態を進める → 描く)を 5 周たどる
//   machines   machines.cs(mode: naive)と fixed-step.cs(mode: fixed)の 2 台の機械を、時間の帯で比べる
//   catch-up   hiccup.cs の、遅れた周でまとめて進める様子と、上限を超えて捨てる時間
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, badge, box, cells, chips, el, kindOf, lane, legend, root, row, slider } from './gp-lib';
import {
  catchUp, drawTrack, fastFrameMs, fixedRun, fixedStepMs, hiccupFrames, hiccupMax, hiccupStep,
  loopFrames, naiveRun, runMs, slowFrameMs, trackCells,
} from './model';

const kinds = ['cycle', 'machines', 'catch-up'] as const;
type Kind = (typeof kinds)[number];

// ---- cycle -------------------------------------------------------------------------------------------

function cycleNotes() {
  const frames = loopFrames();
  return [
    'ゲームループの 1 周は、入力を見る → 状態を進める → 描く、の 3 つです。線路の上のロボット R を動かします。はじめは位置 1(左から 2 マス目)にいます。',
    ...frames.map(({ frame, key, before, position }) => {
      const moved = position > before ? '右へ 1 マス進みます' : position < before ? '左へ 1 マス戻ります' : '動きません';
      return `${frame} 周目: 入力は「${key}」です。状態を進めると、位置 ${before} から ${moved}(位置 ${position})。最後に線路を ${drawTrack(position)} と描きます。`;
    }),
  ];
}

function renderCycle(stage: HTMLElement, index: number) {
  const view = root(stage);
  const frames = loopFrames();
  const frame = index === 0 ? undefined : frames[index - 1]!;
  const position = frame ? frame.position : frames[0]!.before;
  const input = box('1. 入力を見る', { active: !!frame, sub: frame ? `押されたキー: ${frame.key}` : 'キーを読む' });
  const update = box('2. 状態を進める', { active: !!frame, sub: frame ? `位置 ${frame.before} → ${frame.position}` : '位置を変える' });
  const draw = box('3. 描く', { active: !!frame, sub: frame ? drawTrack(position) : '線路を文字で描く' });
  view.append(row(input, update, draw));
  view.append(arrow(frame ? `↻ ${frame.frame} 周目が終わり、次の周へ` : '↻ 3 つを 1 周として、くり返す'));
  view.append(cells(trackCells, (i) => ({ text: i === position ? 'R' : '', on: i === position }), `線路 ${drawTrack(position)}`));
  view.append(chips(...frames.map((item) => badge(`${item.frame}: ${item.key}`, frame?.frame === item.frame ? 'accent' : 'neutral'))));
}

// ---- machines ----------------------------------------------------------------------------------------

const checkpoints = [500, 1000, 1500, 2000];

interface MachineState { slowMs: number; mode: 'naive' | 'fixed' }

function runs(state: MachineState) {
  const run = state.mode === 'naive' ? naiveRun : fixedRun;
  return [
    { name: '速い機械', ms: fastFrameMs, run: run(fastFrameMs) },
    { name: '遅い機械', ms: state.slowMs, run: run(state.slowMs) },
  ];
}

/** time ミリ秒までに終わった周と、そこまでの位置です。 */
function until(frames: { time: number; updates: number; position: number }[], time: number) {
  const done = frames.filter((frame) => frame.time <= time);
  return { draws: done.length, updates: done.reduce((sum, frame) => sum + frame.updates, 0), position: done.at(-1)?.position ?? 0 };
}

function machineNotes(state: MachineState) {
  const [fast, slow] = runs(state);
  const intro = state.mode === 'naive'
    ? `1 周で 1 マス進めるループを、1 周 ${fast!.ms} ミリ秒の速い機械と、1 周 ${slow!.ms} ミリ秒の遅い機械で ${runMs} ミリ秒動かします。青い線が「描いた」時刻です。`
    : `刻みを ${fixedStepMs} ミリ秒に決め、貯まった時間の分だけ進めます。速い機械は 1 周 ${fast!.ms} ミリ秒、遅い機械は 1 周 ${slow!.ms} ミリ秒です。青い線は描いた時刻、緑の点は進めた時刻です。`;
  return [intro, ...checkpoints.map((time) => {
    const a = until(fast!.run.frames, time);
    const b = until(slow!.run.frames, time);
    if (state.mode === 'naive') {
      const gap = a.position === b.position ? '同じ位置です' : `${Math.abs(a.position - b.position)} マスの差が付きました`;
      return `${time} ミリ秒: 速い機械は ${a.draws} 周して ${a.position} マス、遅い機械は ${b.draws} 周して ${b.position} マス。${gap}。`;
    }
    const same = a.position === b.position ? 'どちらも同じ位置です' : `位置は ${a.position} と ${b.position} です(遅い機械は次の周でまとめて追いつきます)`;
    return `${time} ミリ秒: 描いた回数は ${a.draws} 回と ${b.draws} 回で違いますが、進めた回数は ${a.updates} 回と ${b.updates} 回。${same}。`;
  })];
}

function renderMachines(stage: HTMLElement, index: number, state: MachineState) {
  const view = root(stage);
  const time = index === 0 ? 0 : checkpoints[index - 1]!;
  const list = el('div', 'gpv-row');
  list.dataset.wide = '';
  for (const machine of runs(state)) {
    const done = until(machine.run.frames, time);
    const card = box(`${machine.name}(1 周 ${machine.ms} ミリ秒)`, { active: index > 0 });
    const marks = machine.run.frames.filter((frame) => frame.time <= time).flatMap((frame, at, all) => {
      const draw = { at: frame.time };
      if (state.mode === 'naive') return [draw];
      const previous = at === 0 ? 0 : all[at - 1]!.time;
      // 進めた時刻は、刻みの区切り(250, 500, …)のうち、この周の間に来たもの
      const steps: { at: number; tone: 'value' }[] = [];
      for (let t = Math.ceil((previous + 1) / fixedStepMs) * fixedStepMs; t <= frame.time; t += fixedStepMs) steps.push({ at: t, tone: 'value' });
      return [draw, ...steps];
    });
    card.append(lane(runMs, time, marks, `${machine.name}の時間の帯。${time} ミリ秒まで`));
    card.append(cells(trackCells * 2, (i) => ({ on: i === Math.min(done.position, trackCells * 2 - 1), text: i === Math.min(done.position, trackCells * 2 - 1) ? 'R' : '' }), `位置 ${done.position}`));
    card.append(el('div', 'gpv-big', state.mode === 'naive'
      ? `${done.draws} 周 → ${done.position} マス`
      : `描いた ${done.draws} 回 / 進めた ${done.updates} 回`));
    list.append(card);
  }
  view.append(list);
  view.append(legend(state.mode === 'naive' ? [{ text: '描いた(1 周)' }] : [{ text: '描いた(1 周)' }, { text: '進めた(刻み 1 つ)', tone: 'value' }]));
}

// ---- catch-up ----------------------------------------------------------------------------------------

interface CatchState { long: number }

function catchFrames(state: CatchState) {
  const frames = [...hiccupFrames];
  frames[2] = state.long;
  return catchUp(frames, hiccupStep, hiccupMax);
}

function catchNotes(state: CatchState) {
  const frames = catchFrames(state);
  return [
    `刻みは ${hiccupStep} ミリ秒、1 周で進める回数の上限は ${hiccupMax} 回です。3 周目だけ ${state.long} ミリ秒かかった、とします(スライダーで変えられます)。`,
    ...frames.map((frame) => {
      const base = `${frame.frame} 周目: ${frame.ms} ミリ秒たち、貯まった時間は ${frame.lagBefore} ミリ秒。刻み ${hiccupStep} ミリ秒ずつ ${frame.updates} 回進めて、位置 ${frame.position}。`;
      return frame.dropped
        ? `${base}上限の ${hiccupMax} 回まで進めても ${frame.dropped} ミリ秒残ったので、それは捨てます。`
        : base;
    }),
  ];
}

function renderCatch(stage: HTMLElement, index: number, state: CatchState) {
  const view = root(stage);
  const frames = catchFrames(state);
  const frame = index === 0 ? undefined : frames[index - 1]!;
  const lagBlocks = el('div', 'gpv-meter');
  lagBlocks.setAttribute('role', 'img');
  if (frame) {
    const full = Math.floor(frame.lagBefore / hiccupStep);
    for (let i = 0; i < full; i++) {
      const block = el('span');
      if (i >= frame.updates) block.dataset.tone = 'warning';
      lagBlocks.append(block);
    }
    if (frame.lagBefore % hiccupStep) {
      const part = el('span');
      part.dataset.tone = 'part';
      lagBlocks.append(part);
    }
    lagBlocks.setAttribute('aria-label', `貯まった時間 ${frame.lagBefore} ミリ秒。進めた ${frame.updates} 回、捨てた ${frame.dropped} ミリ秒`);
  } else {
    lagBlocks.setAttribute('aria-label', 'まだ時間は貯まっていない');
  }
  const lag = box('貯まった時間', { active: !!frame, sub: frame ? `${frame.lagBefore} ミリ秒(升 1 つ = 刻み ${hiccupStep} ミリ秒)` : '0 ミリ秒' });
  lag.append(lagBlocks);
  const result = box('この周で進めた回数', { active: !!frame, tone: frame?.dropped ? 'warning' : undefined, sub: frame ? (frame.dropped ? `上限 ${hiccupMax} 回。${frame.dropped} ミリ秒を捨てた` : `${frame.updates} 回`) : `上限 ${hiccupMax} 回` });
  result.append(el('div', 'gpv-big', frame ? `${frame.updates} 回` : '—'));
  view.append(row(lag, result));
  const position = frame?.position ?? 0;
  const width = 16;
  view.append(cells(width, (i) => ({ on: i === Math.min(position, width - 1), text: i === Math.min(position, width - 1) ? 'R' : '' }), `位置 ${position}`));
  view.append(chips(...frames.map((item) => badge(`${item.frame} 周目 ${item.ms}`, frame?.frame === item.frame ? (item.dropped ? 'warning' : 'accent') : 'neutral'))));
  view.append(legend([{ text: '升: 進めた刻み', tone: 'value' }]));
}

// ---- module ------------------------------------------------------------------------------------------

const titles: Record<Kind, string> = {
  cycle: 'ゲームループの 1 周',
  machines: '速い機械と遅い機械',
  'catch-up': '遅れた周で、まとめて取り戻す',
};

export default {
  title: 'ゲームループの図',
  summary: 'ゲームループの 1 周、速さの違う 2 台の機械での進み方、決まった刻みで遅れを取り戻す様子を、ページの C# の例と同じ数で段階ごとに確かめます。',
  mount(host, ctx, props = {}) {
    const kind = kindOf(kinds, props.kind, 'cycle');
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    let setup: ((controls: HTMLElement, reset: () => void) => void) | undefined;
    switch (kind) {
      case 'cycle':
        notes = cycleNotes;
        render = renderCycle;
        break;
      case 'machines': {
        const state: MachineState = { slowMs: slowFrameMs, mode: props.mode === 'fixed' ? 'fixed' : 'naive' };
        notes = () => machineNotes(state);
        render = (stage, step) => renderMachines(stage, step, state);
        setup = (controls, reset) => slider(controls, '遅い機械の 1 周', 250, 1000, 125, state.slowMs, (value) => `${value} ミリ秒`, (value) => {
          state.slowMs = value;
          reset();
        });
        break;
      }
      case 'catch-up': {
        const state: CatchState = { long: hiccupFrames[2]! };
        notes = () => catchNotes(state);
        render = (stage, step) => renderCatch(stage, step, state);
        setup = (controls, reset) => slider(controls, '3 周目にかかった時間', 100, 1500, 100, state.long, (value) => `${value} ミリ秒`, (value) => {
          state.long = value;
          reset();
        });
        break;
      }
    }
    const summary = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    const title = typeof props.title === 'string' ? props.title : titles[kind];
    return mountPlayer(host, ctx, { title, summary, steps: notes, setup, render });
  },
} satisfies VizModule;
