// ゲームプログラミングのパターン 第2回(毎フレームの更新)の図です。
// 数はすべて model.ts で、ページの C# の例(code/game-patterns/02-update-method)と同じ手順で求めます。
//   calls   update-method.cs の、リストに並んだ物へ 1 つずつ Update を呼ぶ様子(mode: forgot で one-loop.cs)
//   spawn   burst-crash.cs(mode: crash)と pending.cs(mode: pending)の、生まれる物と消える物
//   order   order.cs の、並べる順番で煙の高さが変わる様子
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, badge, box, chips, el, kindOf, list, root, row } from './gp-lib';
import { crashFrame, fireworks, forgottenLoop, orderRun, updateCalls } from './model';

const kinds = ['calls', 'spawn', 'order'] as const;
type Kind = (typeof kinds)[number];
const skyHeight = 5;

/** 高さを縦の升で描きます(下が lowest)。 */
function sky(things: { name: string; height: number; active?: boolean }[], lowest = 0) {
  const node = el('div', 'gpv-sky');
  node.style.setProperty('--gpv-count', String(things.length));
  for (const thing of things) {
    const column = el('div', 'gpv-column');
    column.setAttribute('role', 'img');
    column.setAttribute('aria-label', `${thing.name} 高さ ${thing.height}`);
    for (let level = skyHeight; level >= lowest; level--) {
      const cell = el('span', 'gpv-cell', level === thing.height ? String(level) : '');
      if (level === thing.height) {
        cell.dataset.on = '';
        if (thing.active) cell.dataset.focus = '';
      }
      column.append(cell);
    }
    column.append(el('div', 'gpv-label', thing.name));
    node.append(column);
  }
  return node;
}

// ---- calls -------------------------------------------------------------------------------------------

function callNotes(forgot: boolean) {
  if (forgot) {
    return [
      'ループの中に、ロケットを動かす処理だけが書いてあります。風船は後から足しましたが、動かす処理を書き忘れました。',
      ...forgottenLoop().map(({ frame, rocket, balloon }) =>
        `${frame} フレーム目: ロケットは高さ ${rocket} に上がりました。風船は、ループが風船のことを知らないので、高さ ${balloon} のままです。`),
    ];
  }
  const calls = updateCalls();
  return [
    'リストには、ロケットと風船が並んでいます。ループは「並んだ順に Update を呼ぶ」だけで、相手がロケットか風船かを知りません。',
    ...calls.map(({ frame, name, heights }) => {
      const height = heights.find((thing) => thing.name === name)!.height;
      const rule = name === 'ロケット' ? '1 フレームに 1 マス上がる決まりなので' : `2 フレームに 1 マス上がる決まりです。何フレーム目かは風船が自分で数えているので`;
      return `${frame} フレーム目: ${name}.Update() を呼びます。${rule}、高さは ${height} です。`;
    }),
  ];
}

function renderCalls(stage: HTMLElement, index: number, forgot: boolean) {
  const view = root(stage);
  if (forgot) {
    const frames = forgottenLoop();
    const frame = index === 0 ? { frame: 0, rocket: 0, balloon: 0 } : frames[index - 1]!;
    const loop = box('ループの中身', { active: index > 0, sub: 'ロケットの高さを 1 増やす' });
    loop.append(list([{ text: 'ロケットを動かす', active: index > 0 }, { text: '(風船を動かす処理がない)', tone: 'muted' }], 'ループの中身'));
    view.append(row(loop, box(`${frame.frame} フレーム目`, { sub: '高さ', active: index > 0 })));
    view.append(sky([{ name: 'ロケット', height: frame.rocket, active: index > 0 }, { name: '風船', height: frame.balloon }]));
    return;
  }
  const calls = updateCalls();
  const call = index === 0 ? undefined : calls[index - 1]!;
  const heights = call?.heights ?? [{ name: 'ロケット', height: 0 }, { name: '風船', height: 0 }];
  const loop = box('ループ', { active: !!call, sub: call ? `${call.frame} フレーム目` : 'foreach で順に呼ぶ' });
  loop.append(list(heights.map(({ name }) => ({ text: `${name}.Update()`, active: call?.name === name })), 'リストに並んだ物'));
  const thing = box(call ? `${call.name} の Update` : '物それぞれの Update', { active: !!call, sub: call ? (call.name === 'ロケット' ? '高さ + 1' : '2 回に 1 回、高さ + 1') : '動き方は物が知っている' });
  view.append(row(loop, thing));
  view.append(sky(heights.map((item) => ({ ...item, active: item.name === call?.name }))));
}

// ---- spawn -------------------------------------------------------------------------------------------

function spawnNotes(crash: boolean) {
  if (crash) {
    return [
      'ロケットは、高さ 3 になったら火花を 2 つ、自分でリストに Add します。リストは foreach で回している最中です。',
      ...Array.from({ length: crashFrame - 1 }, (_, i) => `${i + 1} フレーム目: ロケットが高さ ${i + 1} に上がります。リストの数は 1 個のままなので、問題は起きません。`),
      `${crashFrame} フレーム目: ロケットが高さ ${crashFrame} で火花を Add しました。回している最中にリストが変わったので、foreach が次へ進むときに InvalidOperationException が起きて止まります。`,
    ];
  }
  const frames = fireworks();
  return [
    '生まれた物は born に入れ、消える物は IsDone で知らせます。どちらも、全員の Update が終わった後でまとめてリストに反映します。',
    ...frames.map(({ frame, updated, born, after }) => {
      const done = updated.filter((thing) => thing.done).map((thing) => thing.name);
      const parts = [`${frame} フレーム目: Update の後は ${updated.map((thing) => thing.name).join('、') || 'なし'}。`];
      if (born.length) parts.push(`born に ${born.join('、')} が入りました(このフレームでは動きません)。`);
      if (done.length) parts.push(`IsDone になった ${done.join('、')} を取り除きます。`);
      parts.push(`残りは ${after.length ? after.join('、') : 'なし'} です。`);
      return parts.join('');
    }),
  ];
}

function renderSpawn(stage: HTMLElement, index: number, crash: boolean) {
  const view = root(stage);
  if (crash) {
    const height = Math.min(index, crashFrame);
    const broke = index >= crashFrame;
    const items = [{ text: `ロケット(高さ ${height})`, active: index > 0 }];
    if (broke) items.push({ text: '火花(Add された)', active: false }, { text: '火花(Add された)', active: false });
    const loop = box('foreach で回しているリスト', { active: index > 0, tone: broke ? 'warning' : undefined, sub: broke ? `${items.length} 個に増えた` : `${items.length} 個` });
    loop.append(list(items.map((item, at) => ({ ...item, tone: at > 0 ? 'warning' as const : undefined })), 'リスト'));
    const result = box(broke ? 'InvalidOperationException' : '問題なし', { tone: broke ? 'warning' : 'value', sub: broke ? '回している最中に中身が変わった' : `${Math.max(index, 0)} フレーム目まで` });
    view.append(row(loop, result));
    view.append(chips(...Array.from({ length: crashFrame }, (_, i) => badge(`${i + 1} フレーム目`, i + 1 === index ? (i + 1 === crashFrame ? 'warning' : 'accent') : 'neutral'))));
    return;
  }
  const frames = fireworks();
  const frame = index === 0 ? undefined : frames[index - 1]!;
  const updated = box('1. 全員の Update', { active: !!frame, sub: frame ? `${frame.frame} フレーム目` : 'リストの順に呼ぶ' });
  updated.append(list(frame ? frame.updated.map((thing) => ({ text: thing.name + (thing.done ? ' → IsDone' : ''), tone: thing.done ? 'warning' as const : undefined })) : [{ text: 'ロケット(0)' }], 'Update の後'));
  const born = box('2. born をまとめて足す', { active: !!frame?.born.length, sub: frame?.born.length ? `${frame.born.length} 個` : 'なし' });
  born.append(list(frame?.born.length ? frame.born.map((name) => ({ text: name, tone: 'value' as const })) : [{ text: '(なし)', tone: 'muted' as const }], 'born'));
  const after = box('3. IsDone を取り除いた後', { active: !!frame, sub: frame ? `${frame.after.length} 個` : '1 個' });
  after.append(list(frame ? (frame.after.length ? frame.after.map((name) => ({ text: name })) : [{ text: '(何もない)', tone: 'muted' as const }]) : [{ text: 'ロケット(0)' }], '次のフレームのリスト'));
  view.append(row(updated, born, after));
}

// ---- order -------------------------------------------------------------------------------------------

function orderNotes() {
  const a = orderRun(true);
  const b = orderRun(false);
  return [
    '煙は、Update の中で「今のロケットの高さ - 1」を自分の高さにします。同じ 2 つの物を、並べる順番だけ変えて比べます。',
    ...a.map((call, i) => {
      const other = b[i]!;
      return `${call.frame} フレーム目の ${i % 2 + 1} 番目: 左は${call.who}、右は${other.who}の Update。左の煙は高さ ${call.smoke}、右の煙は高さ ${other.smoke}(ロケットは左 ${call.rocket}、右 ${other.rocket})。`;
    }),
  ];
}

function renderOrder(stage: HTMLElement, index: number) {
  const view = root(stage);
  const cards: HTMLElement[] = [];
  for (const rocketFirst of [true, false]) {
    const calls = orderRun(rocketFirst);
    const call = index === 0 ? undefined : calls[index - 1];
    const label = rocketFirst ? 'ロケット → 煙' : '煙 → ロケット';
    const card = box(label, { active: !!call, sub: call ? `${call.frame} フレーム目: ${call.who}.Update()` : '並べる順番' });
    const rocket = call?.rocket ?? 0;
    const smoke = call?.smoke ?? 0;
    const gap = rocket - smoke;
    card.append(sky([
      { name: 'ロケット', height: rocket, active: call?.who === 'ロケット' },
      { name: '煙', height: smoke, active: call?.who === '煙' },
    ], -1));
    card.append(el('div', 'gpv-big', call ? `差 ${gap} マス` : '差 —'));
    cards.push(card);
  }
  const pair = row(...cards);
  pair.dataset.wide = '';
  view.append(pair, arrow('煙は「ロケットの高さ - 1」を読む'));
}

// ---- module ------------------------------------------------------------------------------------------

const titles: Record<Kind, string> = {
  calls: '並んだ物に、1 つずつ Update を呼ぶ',
  spawn: '回している最中に、物が増える・消える',
  order: '呼ぶ順番で、結果が変わる',
};

export default {
  title: '毎フレームの更新の図',
  summary: 'リストに並んだ物へ順に Update を呼ぶ様子、回している最中に物が増えたり消えたりするときの直し方、呼ぶ順番で結果が変わる様子を、ページの C# の例と同じ数で段階ごとに確かめます。',
  mount(host, ctx, props = {}) {
    const kind = kindOf(kinds, props.kind, 'calls');
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    switch (kind) {
      case 'calls': {
        const forgot = props.mode === 'forgot';
        notes = () => callNotes(forgot);
        render = (stage, step) => renderCalls(stage, step, forgot);
        break;
      }
      case 'spawn': {
        const crash = props.mode === 'crash';
        notes = () => spawnNotes(crash);
        render = (stage, step) => renderSpawn(stage, step, crash);
        break;
      }
      case 'order':
        notes = orderNotes;
        render = renderOrder;
        break;
    }
    const summary = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    const title = typeof props.title === 'string' ? props.title : titles[kind];
    return mountPlayer(host, ctx, { title, summary, steps: notes, render });
  },
} satisfies VizModule;

