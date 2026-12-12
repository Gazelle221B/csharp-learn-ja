// ゲームプログラミングのパターン 第5回(状態)の図です。
// 数はすべて state-model.ts で、ページの C# の例(code/game-patterns/05-state)と同じ手順で求めます。
//   flags    flags.cs(旗 2 本の 4 通りの組み合わせ)と、mode: enum の enum-switch.cs(3 つの値)
//   machine  mode: enum の enum-grows.cs と、state-pattern.cs の様子の移り変わり
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, badge, box, chips, el, kindOf, list, root, row } from './gp-lib';
import {
  enumTrace, flagsInput, flagsTrace, growInput, growTrace, patternTrace, startBattery, stateNames, type DroneFrame, type DroneState,
} from './state-model';

const kinds = ['flags', 'machine'] as const;
type Kind = (typeof kinds)[number];

const keyNames: Record<string, string> = { u: '飛ぶ', l: '下りる', c: '充電の線', p: '写真', '.': 'なし' };

/** 電池の残りを 10 ずつの升で描きます。 */
function batteryMeter(battery: number) {
  const meter = el('div', 'gpv-meter');
  meter.setAttribute('role', 'img');
  meter.setAttribute('aria-label', `電池 ${battery}`);
  for (let i = 0; i < 10; i++) {
    const cell = el('span');
    if (i >= Math.min(battery, 100) / 10) cell.dataset.empty = '';
    else if (battery <= 10) cell.dataset.tone = 'warning';
    meter.append(cell);
  }
  return meter;
}

// ---- flags -------------------------------------------------------------------------------------------

const combos: { flying: boolean; charging: boolean; label: string }[] = [
  { flying: false, charging: false, label: '着地' },
  { flying: true, charging: false, label: '飛行' },
  { flying: false, charging: true, label: '充電' },
  { flying: true, charging: true, label: 'ありえない(線をつないだまま飛ぶ)' },
];

function flagNotes(useEnum: boolean) {
  if (!useEnum) {
    return [
      `旗 flying と charging の 2 本で覚えます。2 本の true・false の組み合わせは 4 通りあり、そのうち 1 つは本当はありえない組み合わせです。押すキーは ${[...flagsInput].join('・')}、電池は ${startBattery} から始まります。`,
      ...flagsTrace().map(({ frame, key, flying, charging, battery, broken }) =>
        `${frame} フレーム目: ${key}(${keyNames[key]})を押しました。飛ぶ ${flying}、充電 ${charging}、電池 ${battery}。${broken ? '飛びながら充電している、ありえない組み合わせになりました。' : ''}`),
    ];
  }
  return [
    `enum DroneState の 1 つの値で覚えます。入れられるのは Landed・Flying・Charging の 3 つだけで、ありえない組み合わせは書けません。押すキーは旗のときと同じ ${[...flagsInput].join('・')} です。`,
    ...enumTrace().map(({ frame, key, before, state, battery, ignored }) =>
      `${frame} フレーム目: ${key}(${keyNames[key]})。${before} の case で見て、${ignored ? `${before} では ${key} に何もしないので、そのままです` : `${state} に変わりました`}。電池 ${battery}。`),
  ];
}

function renderFlags(stage: HTMLElement, index: number, useEnum: boolean) {
  const view = root(stage);
  if (!useEnum) {
    const frame = index > 0 ? flagsTrace()[index - 1] : undefined;
    const now = frame ?? { flying: false, charging: false, battery: startBattery, broken: false, key: '' };
    const flags = box('旗 2 本', { active: !!frame, tone: now.broken ? 'warning' : undefined, sub: frame ? `${frame.frame} フレーム目: ${frame.key} を押した` : 'はじめ' });
    flags.append(chips(badge(`flying ${now.flying}`, now.flying ? 'accent' : 'neutral'), badge(`charging ${now.charging}`, now.charging ? 'accent' : 'neutral')));
    flags.append(batteryMeter(now.battery));
    const table = box('4 通りの組み合わせ', { sub: '今の組み合わせに印' });
    table.append(list(combos.map((combo) => ({
      text: `${combo.flying ? 'T' : 'F'}・${combo.charging ? 'T' : 'F'} → ${combo.label}`,
      active: combo.flying === now.flying && combo.charging === now.charging,
      tone: combo.flying && combo.charging ? 'warning' : undefined,
    })), '組み合わせ'));
    view.append(row(flags, table));
    return;
  }
  const frame = index > 0 ? enumTrace()[index - 1] : undefined;
  const state: DroneState = frame?.state ?? 'Landed';
  const current = box('state(enum の 1 つの値)', { active: true, tone: 'value', sub: frame ? `${frame.frame} フレーム目: ${frame.key} を押した` : 'はじめ' });
  current.append(el('div', 'gpv-big', state));
  current.append(batteryMeter(frame?.battery ?? startBattery));
  const values = box('入れられる値', { sub: frame?.ignored ? `${frame.key} は無視した` : '3 つだけ' });
  values.append(list((['Landed', 'Flying', 'Charging'] as DroneState[]).map((value) => ({ text: `${value}(${stateNames[value]})`, active: value === state })), '入れられる値'));
  view.append(row(current, values));
}

// ---- machine -----------------------------------------------------------------------------------------

function machineFrames(useEnum: boolean) {
  return useEnum ? growTrace() : patternTrace();
}

function machineNotes(useEnum: boolean) {
  const frames = machineFrames(useEnum);
  const intro = useEnum
    ? `enum のまま、飛び始めにプロペラを回し、下りたら止めて写真の枚数を知らせます。下りる道は l と電池切れの 2 つあり、電池切れのほうには止める仕事を書き忘れています。押すキーは ${growInput} です。`
    : `様子ごとのクラスにして、出る仕事(Exit)と入る仕事(Enter)を様子の側に持たせます。切り替えるのは Drone の ChangeTo だけなので、どの道で下りても Exit が呼ばれます。押すキーは ${growInput} です。`;
  return [intro, ...frames.map((frame) => {
    const head = `${frame.frame} フレーム目: ${frame.key}(${keyNames[frame.key]})。`;
    const moved = frame.before !== frame.state;
    const why = frame.cause === 'update' ? '電池が 0 になったので下りました。' : moved ? `${stateNames[frame.before]} → ${stateNames[frame.state]} に変わりました。` : `${stateNames[frame.state]} のままです。`;
    const extra = frame.messages.length ? `出る仕事で「${frame.messages.join('、')}」と知らせ、プロペラを止めました。` : '';
    const bug = useEnum && frame.state !== 'Flying' && frame.propeller ? '着地しているのに、プロペラが回ったままです。' : '';
    return `${head}${why}${extra}${bug}電池 ${frame.battery}。`;
  })];
}

function renderMachine(stage: HTMLElement, index: number, useEnum: boolean) {
  const view = root(stage);
  const frames = machineFrames(useEnum);
  const frame: DroneFrame | undefined = index > 0 ? frames[index - 1] : undefined;
  const state: DroneState = frame?.state ?? 'Landed';
  const broken = useEnum && !!frame && frame.state !== 'Flying' && frame.propeller;
  const states = (['Landed', 'Flying', 'Charging'] as DroneState[]).map((value) => box(useEnum ? value : `${value}State`, {
    active: value === state,
    tone: value === state && broken ? 'warning' : value === state ? 'value' : 'muted',
    sub: stateNames[value] + (frame && value === frame.before && frame.before !== frame.state ? '(出た)' : value === state && frame && frame.before !== frame.state ? '(入った)' : ''),
  }));
  view.append(row(...states));
  view.append(arrow(frame ? (frame.cause === 'update' ? '電池切れ(Update が次の様子を返した)' : frame.cause === 'key' ? `${frame.key} を押した(Handle が次の様子を返した)` : '移らない') : 'はじめは着地'));
  const drone = box('ドローン', { active: !!frame, tone: broken ? 'warning' : undefined, sub: `プロペラ ${frame?.propeller ? '回る' : '止まる'}${state === 'Flying' ? `、この飛行で ${frame?.photos ?? 0} 枚` : ''}` });
  drone.append(batteryMeter(frame?.battery ?? startBattery));
  const said = box('知らせ', { active: !!frame?.messages.length, sub: frame?.messages.length ? '出る仕事が知らせた' : 'なし' });
  said.append(el('div', 'gpv-sub', frame?.messages.join(' / ') || '—'));
  view.append(row(drone, said));
  view.append(chips(...[...growInput].map((key, i) => badge(key, i === index - 1 ? 'accent' : 'neutral'))));
}

// ---- module ------------------------------------------------------------------------------------------

const titles: Record<Kind, string> = {
  flags: '旗の組み合わせと enum の値',
  machine: 'ドローンの様子の移り変わり',
};

export default {
  title: '状態の図',
  summary: 'ドローンの様子を、bool の旗 2 本、enum の値、様子ごとのクラスで覚えたときの違いを、ページの C# の例と同じキーと電池の数で段階ごとに確かめます。',
  mount(host, ctx, props = {}) {
    const kind = kindOf(kinds, props.kind, 'flags');
    const useEnum = props.mode === 'enum';
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    switch (kind) {
      case 'flags':
        notes = () => flagNotes(useEnum);
        render = (stage, step) => renderFlags(stage, step, useEnum);
        break;
      case 'machine':
        notes = () => machineNotes(useEnum);
        render = (stage, step) => renderMachine(stage, step, useEnum);
        break;
    }
    const summary = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    const title = typeof props.title === 'string' ? props.title : titles[kind];
    return mountPlayer(host, ctx, { title, summary, steps: notes, render });
  },
} satisfies VizModule;
