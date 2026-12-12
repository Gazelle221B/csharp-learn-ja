// ゲームプログラミングのパターン 第8回(コンポーネント)の図です。
// 数はすべて component-model.ts で、ページの C# の例(code/game-patterns/08-component)と同じ手順で求めます。
//   ranch  big.cs(mode: big)、parts.cs(省略)、message.cs(mode: message)の、1 フレームずつの牧場
//   order  order.cs の、部品を 1 つずつ呼んだ様子(mode: good で Wander → Walk → Look、bad で Look → Wander → Walk)
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, badge, box, cells, chips, el, kindOf, list, root, row } from './gp-lib';
import {
  badOrder, bigTrace, fieldSize, goodOrder, messageThings, orderTrace, partLabel, partsThings, ranchTrace,
  type RanchFrame, type ThingSpec,
} from './component-model';

const kinds = ['ranch', 'order'] as const;
type Kind = (typeof kinds)[number];
type RanchMode = 'big' | 'parts' | 'message';

const frameCount = (mode: RanchMode) => (mode === 'big' ? 3 : 5);

function field(text: string, label: string, warnFrom = fieldSize) {
  return cells(fieldSize, (i) => ({
    text: text[i] === '.' ? '' : text[i],
    on: text[i] === 'D' || text[i] === 'S',
    tone: text[i] === '#' ? 'value' : i >= warnFrom ? 'warning' : undefined,
  }), label);
}

function startField(specs: ThingSpec[]) {
  const line = [...'.'.repeat(fieldSize)];
  for (const spec of specs) {
    const look = spec.parts.find((part) => part.kind === 'look');
    if (look && look.kind === 'look') line[spec.position] = look.mark;
  }
  return line.join('');
}

// ---- ranch -------------------------------------------------------------------------------------------

function ranchNotes(mode: RanchMode) {
  if (mode === 'big') {
    return [
      '犬のクラス Dog が、キーを読む・歩く・描く・鳴くを全部持っています。ヒツジのクラス Sheep は、柵の判定を足す前の Dog を写して作りました。',
      ...bigTrace().map(({ frame, field: line, sounds, sheep, broken }) =>
        `${frame} フレーム目: ${line}。犬は a で左へ歩こうとします。${sounds.length ? '柵に当たったので、ワンと鳴きました。' : ''}ヒツジは位置 ${sheep} へ進みました。${broken ? 'ヒツジの歩き方には柵の判定がないので、柵(位置 7)の上に乗ってしまいました。' : ''}`),
    ];
  }
  const frames = ranchTrace(mode === 'message' ? messageThings : partsThings, frameCount(mode), { messages: mode === 'message' });
  const intro = mode === 'message'
    ? '部品どうしは、持ち主の Send で知らせを送り合います。歩く部品 Walk は柵に当たると「ぶつかった」と送るだけで、誰が聞くかを知りません。'
    : '物(Thing)は、名前・位置などのみんなで使う値と、部品の一覧だけを持ちます。犬もヒツジも柵も風鈴も、同じ Thing に違う部品を持たせた物です。';
  return [intro, ...frames.map((frame) => ranchFrameNote(frame, mode))];
}

function ranchFrameNote(frame: RanchFrame, mode: RanchMode) {
  const sheep = frame.things.find((thing) => thing.name === 'ヒツジ')!;
  const parts = [`${frame.frame} フレーム目: ${frame.field}。ヒツジは位置 ${sheep.position} です。`];
  if (mode === 'message') {
    parts.push(frame.messages.length ? `送られた知らせ: ${frame.messages.join('、')}。` : '知らせは送られませんでした。');
  } else if (sheep.blocked) {
    parts.push('ヒツジは柵の手前で止まり、持ち主の値 Blocked が true になりました。次のフレームで Wander が向きを変えます。');
  }
  parts.push(frame.sounds.length ? `聞こえた音: ${frame.sounds.join('、')}。` : '');
  return parts.join('');
}

function renderRanch(stage: HTMLElement, index: number, mode: RanchMode) {
  const view = root(stage);
  if (mode === 'big') {
    const frames = bigTrace();
    const frame = index > 0 ? frames[index - 1] : undefined;
    view.append(field(frame?.field ?? '#.D.S..#', '牧場', 7));
    const dog = box('Dog クラス', { active: index > 0, sub: `位置 ${frame?.dog ?? 2}` });
    dog.append(list([{ text: 'キーを読む' }, { text: '歩く(柵の判定あり)', tone: 'value' }, { text: '描く' }, { text: '鳴く', active: !!frame?.sounds.length }], 'Dog の仕事'));
    const sheep = box('Sheep クラス(Dog を写した)', { tone: frame?.broken ? 'warning' : undefined, sub: `位置 ${frame?.sheep ?? 4}` });
    sheep.append(list([{ text: '歩く(柵の判定なし)', active: !!frame?.broken }, { text: '描く' }], 'Sheep の仕事'));
    view.append(row(dog, sheep));
    view.append(chips(...frames.map((item) => badge(`${item.frame} フレーム目`, item === frame ? 'accent' : 'neutral'))));
    return;
  }
  const specs = mode === 'message' ? messageThings : partsThings;
  const frames = ranchTrace(specs, frameCount(mode), { messages: mode === 'message' });
  const frame = index > 0 ? frames[index - 1] : undefined;
  view.append(field(frame?.field ?? startField(specs), '牧場'));
  const boxes = specs.filter((spec) => spec.name !== '柵').map((spec) => {
    const state = frame?.things.find((thing) => thing.name === spec.name);
    const blocked = mode === 'parts' && !!state?.blocked;
    const sound = frame?.sounds.some((text) => text.startsWith(spec.name));
    const node = box(`Thing「${spec.name}」`, {
      active: !!sound || blocked,
      sub: spec.parts.some((part) => part.kind === 'walk')
        ? `位置 ${state?.position ?? spec.position}・向き ${state?.step ?? 0}${mode === 'parts' ? `・Blocked ${blocked}` : ''}`
        : '描く部品がない',
    });
    node.append(list(spec.parts.map((part) => ({ text: partLabel(part) })), `${spec.name}の部品`));
    return node;
  });
  view.append(row(...boxes));
  if (mode === 'message') {
    const messages = box('送られた知らせ', { active: !!frame?.messages.length });
    messages.append(frame?.messages.length ? list(frame.messages.map((text) => ({ text })), '知らせ') : el('div', 'gpv-sub', '(なし)'));
    view.append(messages);
  }
  view.append(chips(...(frame?.sounds.length ? frame.sounds.map((text) => badge(text, 'value')) : [badge('音なし', 'neutral')]),
    ...frames.map((item) => badge(`${item.frame}`, item === frame ? 'accent' : 'neutral'))));
}

// ---- order -------------------------------------------------------------------------------------------

function orderNotes(good: boolean) {
  const { steps } = orderTrace(good ? goodOrder : badOrder);
  return [
    `ヒツジ 1 匹の部品を、一覧の順に 1 つずつ呼びます。並びは ${(good ? goodOrder : badOrder).map(partLabel).join(' → ')} です。位置は、持ち主の Thing を通して受け渡します。`,
    ...steps.map(({ frame, part, position, field: line }) => {
      const what = part.kind === 'look' ? `今の位置 ${position} に S を描きました(${line})。`
        : part.kind === 'walk' ? `1 マス歩いて、位置 ${position} になりました。`
          : '歩く向きを決めました(右へ 1)。';
      const late = !good && part.kind === 'look' ? 'まだ歩く前なので、前のフレームの位置を描いています。' : '';
      return `${frame} フレーム目の ${partLabel(part)}: ${what}${late}`;
    }),
  ];
}

function renderOrder(stage: HTMLElement, index: number, good: boolean) {
  const view = root(stage);
  const parts = good ? goodOrder : badOrder;
  const { steps } = orderTrace(parts);
  const step = index > 0 ? steps[index - 1] : undefined;
  view.append(field(step?.field ?? '#......#', '牧場(このフレームに描いた所まで)'));
  const owner = box('持ち主 Thing「ヒツジ」', { active: step?.part.kind === 'walk', tone: 'value', sub: `位置 ${step?.position ?? 3}` });
  const list1 = box('部品の一覧(上から順に呼ぶ)', { active: !!step, sub: step ? `${step.frame} フレーム目` : 'はじめ' });
  list1.append(list(parts.map((part) => ({ text: partLabel(part), active: part === step?.part })), '部品の一覧'));
  view.append(row(list1, owner));
  view.append(arrow(!step ? '↓' : step.part.kind === 'look' ? `Look が位置 ${step.position} を読む` : step.part.kind === 'walk' ? `Walk が位置を ${step.position} に書く` : 'Wander が向きを書く'));
  view.append(chips(badge(good ? '歩いてから描く' : '描いてから歩く', good ? 'value' : 'warning'),
    ...[1, 2, 3].map((frame) => badge(`${frame} フレーム目`, frame === step?.frame ? 'accent' : 'neutral'))));
}

// ---- module ------------------------------------------------------------------------------------------

const titles: Record<Kind, string> = {
  ranch: '牧場の 1 フレームずつ',
  order: '部品を呼ぶ順番',
};

export default {
  title: 'コンポーネントの図',
  summary: '1 つのクラスが全部を持つ犬と、部品を組み合わせて作った物、部品どうしの知らせ、部品を呼ぶ順番を、ページの C# の例と同じ牧場で 1 段ずつ確かめます。',
  mount(host, ctx, props = {}) {
    const kind = kindOf(kinds, props.kind, 'ranch');
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    switch (kind) {
      case 'ranch': {
        const mode: RanchMode = props.mode === 'big' ? 'big' : props.mode === 'message' ? 'message' : 'parts';
        notes = () => ranchNotes(mode);
        render = (stage, step) => renderRanch(stage, step, mode);
        break;
      }
      case 'order': {
        const good = props.mode !== 'bad';
        notes = () => orderNotes(good);
        render = (stage, step) => renderOrder(stage, step, good);
        break;
      }
    }
    const summary = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    const title = typeof props.title === 'string' ? props.title : titles[kind];
    return mountPlayer(host, ctx, { title, summary, steps: notes, render });
  },
} satisfies VizModule;
