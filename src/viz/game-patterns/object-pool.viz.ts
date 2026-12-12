// ゲームプログラミングのパターン 第14回(オブジェクトプール)の図です。
// 数はすべて object-pool-model.ts で、ページの C# の例(code/game-patterns/14-object-pool)と同じ手順で求めます。
//   machine  new-each.cs(mode: new)・pool.cs(省略)・forget.cs(mode: forget)・ex1.cs(mode: exercise)の機械を 1 フレームずつ
//   full     full.cs の空きがないときの決め方(mode: skip・oldest・grow)。スライダーで棚の数を変える。mode: exercise で ex2.cs
//   stale    stale.cs の、借りた玉の色を戻さない(省略)・戻す(mode: reset)
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, badge, box, cells, chips, el, kindOf, list, root, row, slider } from './gp-lib';
import {
  blows, drawLine, fullRun, life, ruleNames, runMachine, staleTrace, width, type MachineFrame, type MachineOptions, type WhenFull,
} from './object-pool-model';

const kinds = ['machine', 'full', 'stale'] as const;
type Kind = (typeof kinds)[number];

/** このフレームに新しく飛ばした玉の、棚の場所。 */
const takenSlot = (frame: MachineFrame) => (frame.blew && (!frame.full || frame.reused !== undefined || frame.grew !== undefined) ? frame.slots.at(-1) : undefined);

function frameNote(frame: MachineFrame, pool: boolean, options: MachineOptions) {
  const parts: string[] = [];
  if (frame.popped.length) parts.push(pool ? `${frame.popped.map((slot) => `${slot + 1} 番`).join('・')}の玉が ${options.life} フレーム飛んで割れたので、棚へ返しました。` : `${frame.popped.length} 個の玉が割れたので、捨てました。`);
  if (frame.leaked !== undefined) parts.push(`風で ${frame.leaked + 1} 番の玉が割れましたが、棚へ返し忘れました。`);
  const taken = takenSlot(frame);
  if (!frame.blew) parts.push('吹きませんでした。');
  else if (!pool) parts.push(`new で玉を 1 個作って吹きました。`);
  else if (frame.reused !== undefined) parts.push(`棚に空きがないので、一番古い ${frame.reused + 1} 番の玉を早めに割り、吹き直しました。`);
  else if (frame.grew !== undefined) parts.push(`棚に空きがないので、棚を 1 つ増やし(${frame.grew + 1} 番)、その玉を吹きました。`);
  else if (frame.full) parts.push('棚に空きがないので、吹きませんでした。');
  else parts.push(`棚の ${taken! + 1} 番を借りて吹きました。`);
  const tail = pool ? `棚の空き ${frame.free}、作った玉 ${frame.made} 個。` : `作った玉 ${frame.made} 個。`;
  return `${frame.frame} フレーム目: ${parts.join('')} 並びは ${drawLine(frame.xs, options.width)}、${tail}`;
}

function renderFrame(view: HTMLElement, frame: MachineFrame | undefined, options: MachineOptions, leaked: Set<number>) {
  const pool = options.poolSize !== undefined;
  const taken = frame ? takenSlot(frame) : undefined;
  view.append(cells(options.width, (i) => {
    const at = frame ? frame.xs.indexOf(i) : -1;
    if (at < 0) return {};
    return { text: pool ? String(frame!.slots[at]! + 1) : 'o', on: true, focus: frame!.slots[at] === taken && i === 0 };
  }, `玉の並び ${options.width} マス`));
  view.append(arrow(pool ? '↑ 玉の数字は、棚の何番の玉か' : '↑ 左から吹き、1 フレームに 1 マス進む'));
  if (pool) {
    const slots = frame?.inUse ?? Array<boolean>(options.poolSize!).fill(false);
    const shelf = box('棚', { tone: 'value', sub: `${slots.length} つ・空き ${frame?.free ?? slots.length}` });
    shelf.append(cells(slots.length, (i) => ({
      text: String(i + 1), on: slots[i],
      tone: leaked.has(i) ? 'warning' : frame?.popped.includes(i) ? 'value' : undefined,
      focus: i === taken,
    }), '棚の場所。塗った場所は貸している'));
    const machine = box('機械の一覧', { sub: '飛んでいる玉' });
    machine.append(frame && frame.slots.length
      ? list(frame.slots.map((slot) => ({ text: `${slot + 1} 番の玉`, active: slot === taken })), '飛んでいる玉')
      : el('div', 'gpv-sub', '(ない)'));
    view.append(row(shelf, machine));
  } else {
    const made = box('new で作った玉', { tone: 'value', sub: '割れたら捨てる' });
    const thrown = frame ? frame.made - frame.xs.length : 0;
    made.append(el('div', 'gpv-big', `${frame?.made ?? 0} 個`), el('div', 'gpv-sub', `捨てた玉 ${thrown} 個`));
    view.append(made);
  }
  view.append(chips(
    badge(`作った ${frame?.made ?? (options.poolSize ?? 0)} 個`, 'value'),
    badge(`飛んでいる ${frame?.xs.length ?? 0} 個`, 'neutral'),
    badge(frame ? `${frame.frame} フレーム目` : 'はじめ', 'accent'),
    ...(frame?.full ? [badge('空きなし', 'warning')] : []),
  ));
}

function leakedUntil(frames: MachineFrame[], index: number) {
  const set = new Set<number>();
  for (const frame of frames.slice(0, index)) if (frame.leaked !== undefined) set.add(frame.leaked);
  return set;
}

// ---- machine -----------------------------------------------------------------------------------------

function machineOptions(mode: unknown): MachineOptions {
  switch (mode) {
    case 'new': return { blows, life, width };
    case 'forget': return { blows, poolSize: 3, life, width, wind: [3, 6] };
    case 'exercise': return { blows: 'xxxx.x', poolSize: 2, life: 3, width: 4 };
    default: return { blows, poolSize: 3, life, width };
  }
}

function machineIntro(options: MachineOptions, mode: unknown) {
  const blowText = `x のフレームで吹きます(${options.blows})。玉は ${options.life} フレーム飛ぶと割れます。`;
  if (options.poolSize === undefined) return `シャボン玉の機械は、吹くたびに new で玉を作り、割れたら捨てます。${blowText}`;
  if (mode === 'forget') return `棚には玉が 3 つあります。3 フレーム目と 6 フレーム目に風が吹き、一番前の玉が割れますが、そのときは棚へ返すのを忘れます。${blowText}`;
  return `はじめに棚へ玉を ${options.poolSize} つ作っておき、吹くときは空いている玉を借り、割れたら棚へ返します。${blowText}`;
}

// ---- full --------------------------------------------------------------------------------------------

function fullOptions(rule: WhenFull, poolSize: number, exercise: boolean): MachineOptions {
  return exercise ? { blows: 'xxxxx', poolSize: 2, life: 3, width: 4, rule: 'oldest' } : { blows: 'xxxxxx', poolSize, life, width, rule };
}

function fullNotes(rule: WhenFull, poolSize: number, exercise: boolean) {
  const options = fullOptions(rule, poolSize, exercise);
  const result = exercise ? runMachine(options) : fullRun(rule, poolSize);
  return [
    `毎フレーム 1 つ吹きます。棚は ${options.poolSize} つ、玉は ${options.life} フレーム飛ぶと割れます。空きがないときは「${ruleNames[options.rule!]}」と決めました。`,
    ...result.frames.map((frame) => frameNote(frame, true, options)),
    `${result.frames.length} フレームで、作った玉 ${result.made} 個、空きがなかった ${result.fullCount} 回。`,
  ];
}

// ---- stale -------------------------------------------------------------------------------------------

function staleNotes(reset: boolean) {
  const trace = staleTrace(reset);
  return [
    `棚の玉は 4 つで、毎フレーム 1 つ吹きます。1 つ目と 7 つ目だけ にじ色 にします。借りた玉の${reset ? '位置と年に加えて、色も ふつう に戻します' : '位置と年だけを戻し、色は戻しません'}。`,
    ...trace.map(({ frame, slot, color, want }) => `${frame} フレーム目: 棚の ${slot + 1} 番を借りました。${color === want ? `${color} の玉が飛びます。` : `${want} のはずが、前に使ったときの ${color} が残っています。`}`),
  ];
}

function renderStale(stage: HTMLElement, index: number, reset: boolean) {
  const view = root(stage);
  const trace = staleTrace(reset);
  const step = index > 0 ? trace[index - 1] : undefined;
  const colors = step?.colors ?? ['ふつう', 'ふつう', 'ふつう', 'ふつう'];
  const shelf = box('棚の玉の色', { tone: 'value', sub: reset ? '借りるたびに色を戻す' : '色は戻さない' });
  shelf.append(cells(4, (i) => ({
    text: colors[i] === 'にじ' ? 'にじ' : '', on: colors[i] === 'にじ',
    tone: step && i === step.slot && step.color !== step.want ? 'warning' : undefined, focus: step?.slot === i,
  }), '棚の 4 つの玉の色。塗った玉は にじ'));
  const want = box('吹きたい色', { active: !!step, tone: step && step.color !== step.want ? 'warning' : undefined, sub: step ? `${step.frame} フレーム目` : 'はじめ' });
  want.append(el('div', 'gpv-big', step ? `${step.want} → ${step.color}` : '—'));
  view.append(row(shelf, want));
  view.append(chips(...trace.map((item) => badge(`${item.frame}: ${item.color}`, item === step ? (item.color === item.want ? 'accent' : 'warning') : 'neutral'))));
}

// ---- module ------------------------------------------------------------------------------------------

const titles: Record<Kind, string> = {
  machine: 'シャボン玉の機械',
  full: '棚に空きがないとき',
  stale: '借りた玉に残る前の値',
};

export default {
  title: 'オブジェクトプールの図',
  summary: '吹くたびに玉を作る機械と、棚から玉を借りて返す機械、棚に空きがないときの 3 つの決め方、返し忘れ、借りた玉に前の値が残る様子を、ページの C# の例と同じシャボン玉で 1 フレームずつ確かめます。',
  mount(host, ctx, props = {}) {
    const kind = kindOf(kinds, props.kind, 'machine');
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    let setup: ((controls: HTMLElement, reset: () => void) => void) | undefined;
    switch (kind) {
      case 'machine': {
        const options = machineOptions(props.mode);
        const result = runMachine(options);
        const pool = options.poolSize !== undefined;
        notes = () => [machineIntro(options, props.mode), ...result.frames.map((frame) => frameNote(frame, pool, options)),
          pool ? `${result.frames.length} フレームで、作った玉 ${result.made} 個${result.fullCount ? `、空きがなくて吹けなかった ${result.fullCount} 回` : ''}。`
            : `${result.frames.length} フレームで、作った玉 ${result.made} 個。同時に飛んでいたのは最大 ${result.most} 個でした。`];
        render = (stage, step) => {
          const view = root(stage);
          const frame = result.frames[Math.min(step, result.frames.length) - 1];
          renderFrame(view, frame, options, leakedUntil(result.frames, step));
          if (step > result.frames.length) {
            view.append(chips(badge(`作った ${result.made} 個`, 'value'),
              pool ? badge(`吹けなかった ${result.fullCount} 回`, result.fullCount ? 'warning' : 'neutral') : badge(`同時に最大 ${result.most} 個`, 'neutral')));
          }
        };
        break;
      }
      case 'full': {
        const exercise = props.mode === 'exercise';
        const rule = kindOf(['skip', 'oldest', 'grow'] as const, props.mode, 'skip');
        const state = { poolSize: 3 };
        notes = () => fullNotes(rule, state.poolSize, exercise);
        render = (stage, step) => {
          const options = fullOptions(rule, state.poolSize, exercise);
          const result = runMachine(options);
          const frame = result.frames[Math.min(step, result.frames.length) - 1];
          const view = root(stage);
          renderFrame(view, frame, options, new Set());
          if (step > result.frames.length) view.append(chips(badge(`空きがなかった ${result.fullCount} 回`, 'warning'), badge(`作った ${result.made} 個`, 'value')));
        };
        if (!exercise) {
          setup = (controls, reset) => slider(controls, '棚の数', 2, 4, 1, state.poolSize, (value) => `${value} つ`, (value) => {
            state.poolSize = value;
            reset();
          });
        }
        break;
      }
      case 'stale': {
        const reset = props.mode === 'reset';
        notes = () => staleNotes(reset);
        render = (stage, step) => renderStale(stage, step, reset);
        break;
      }
    }
    const summary = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    const title = typeof props.title === 'string' ? props.title : titles[kind];
    return mountPlayer(host, ctx, { title, summary, steps: notes, setup, render });
  },
} satisfies VizModule;
