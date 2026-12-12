// ゲームプログラミングのパターン 第9回(型オブジェクト)の図です。
// 数はすべて type-object-model.ts で、ページの C# の例(code/game-patterns/09-type-object)と同じ手順で求めます。
//   kinds     subclass.cs(mode: subclass)と type-object.cs(省略)の、種類の作り方
//   data      data.cs(省略)と parent.cs(mode: parent)の、文字から読む種類。スライダーで かたい の硬さを変える
//   behavior  behavior.cs の、名前で選ぶ動き
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, badge, box, cells, chips, el, kindOf, list, root, row, slider } from './gp-lib';
import {
  baseKinds, behaviorKinds, firstData, hitTrace, kindLine, loadKinds, loadWithParents, parentData, subclassKnown,
  subclassMake, unreadKind, type BlockKind, type HitFrame,
} from './type-object-model';

const kinds = ['kinds', 'data', 'behavior'] as const;
type Kind = (typeof kinds)[number];

function blockCells(frame: HitFrame | undefined, layout: string, kindList: BlockKind[], label: string) {
  return cells(layout.length, (i) => {
    const kind = kindList.find((item) => item.mark === layout[i])!;
    const hits = frame ? frame.hits[i]! : kind.hardness;
    return {
      text: hits > 0 ? `${kind.mark}${hits}` : '',
      on: hits > 0,
      tone: frame && (frame.alsoBroken.includes(i) || (frame.target === i && frame.broken)) ? 'warning' : undefined,
      focus: frame?.target === i,
    };
  }, label);
}

const kindBox = (kind: BlockKind, options: { active?: boolean; sub?: string; tone?: 'value' | 'warning' | 'muted' } = {}) => {
  const node = box(`種類「${kind.name}」`, { active: options.active, tone: options.tone, sub: options.sub });
  node.append(el('div', 'gpv-big', `${kind.mark} 硬さ ${kind.hardness} 点 ${kind.points}`));
  return node;
};

// ---- kinds -------------------------------------------------------------------------------------------

const subclassLayouts = ['#@#', '#~@'];

function subclassSteps() {
  return subclassLayouts.flatMap((layout) => subclassMake(layout).map((line, i) => ({ layout, mark: layout[i]!, line })));
}

function kindsNotes(subclass: boolean) {
  if (subclass) {
    return [
      '種類ごとにサブクラス NormalBlock・HardBlock・IceBlock を作りました。並びの記号からどのクラスを作るかは、Make の switch が決めます。',
      ...subclassSteps().map(({ layout, mark, line }) => line.includes('作れない')
        ? `並び ${layout} の ${mark}: IceBlock のクラスはあるのに、Make の switch に ${mark} を足し忘れたので、作れませんでした。種類を足すたびに、2 か所を書き換えることになります。`
        : `並び ${layout} の ${mark}: switch が ${mark === '#' ? 'NormalBlock' : 'HardBlock'} を作りました。${line.trim()}。`),
    ];
  }
  const frames = hitTrace(baseKinds, '#~@#', 4);
  return [
    '種類は、1 つのクラス BlockKind のオブジェクトにしました。ブロックは自分の種類を指し、あと何回で壊れるか(Hits)だけを自分で持ちます。左から 1 番目と 4 番目は、同じ「ふつう」のオブジェクトを指しています。',
    ...frames.map(({ frame, target, broken, drawn, score }) =>
      `${frame} フレーム目: ボールは左から ${target + 1} 番目に当たりました。${broken ? '壊れたので、種類の点を足しました。' : 'Hits が 1 減りました。'}${drawn}  点 ${score}。`),
  ];
}

function renderKinds(stage: HTMLElement, index: number, subclass: boolean) {
  const view = root(stage);
  if (subclass) {
    const steps = subclassSteps();
    const step = index > 0 ? steps[index - 1] : undefined;
    const failed = !!step?.line.includes('作れない');
    const classes = box('サブクラス', { sub: '種類ごとに 1 つ' });
    classes.append(list([
      { text: 'NormalBlock(#)', active: step?.mark === '#' },
      { text: 'HardBlock(@)', active: step?.mark === '@' },
      { text: 'IceBlock(~)', active: step?.mark === '~', tone: 'muted' },
    ], 'サブクラス'));
    const make = box('Make の switch', { active: !!step, tone: failed ? 'warning' : undefined, sub: step ? `並び ${step.layout} の ${step.mark}` : 'はじめ' });
    make.append(list([
      ...subclassKnown.map((kind) => ({ text: `'${kind.mark}' → ${kind.mark === '#' ? 'NormalBlock' : 'HardBlock'}`, active: step?.mark === kind.mark })),
      { text: '_ → 作れない', active: failed },
    ], 'switch の行き先'));
    view.append(row(classes, make));
    view.append(arrow(step ? step.line.trim() : '↓'));
    view.append(chips(...steps.map((item, i) => badge(`${item.layout} の ${item.mark}`, i === index - 1 ? (item.line.includes('作れない') ? 'warning' : 'accent') : 'neutral'))));
    return;
  }
  const frames = hitTrace(baseKinds, '#~@#', 4);
  const frame = index > 0 ? frames[index - 1] : undefined;
  const target = frame ? baseKinds.find((kind) => kind.mark === '#~@#'[frame.target]) : undefined;
  view.append(row(...baseKinds.map((kind) => kindBox(kind, {
    active: kind === target,
    sub: `指すブロック: 左から ${[...'#~@#'].flatMap((mark, i) => (mark === kind.mark ? [i + 1] : [])).join('・')} 番目`,
  }))));
  view.append(arrow('↑ ブロックは種類を指す'));
  view.append(blockCells(frame, '#~@#', baseKinds, 'ブロックの並び'));
  view.append(chips(badge(`点 ${frame?.score ?? 0}`, 'value'), ...frames.map((item) => badge(`${item.frame} フレーム目`, item === frame ? 'accent' : 'neutral'))));
}

// ---- data --------------------------------------------------------------------------------------------

const dataText = (hardness: number, parent: boolean) =>
  (parent ? parentData : firstData).replace(/かたい,@,\d,/, `かたい,@,${hardness},`);

function dataNotes(hardness: number, parent: boolean) {
  const text = dataText(hardness, parent);
  if (parent) {
    const loaded = loadWithParents(text);
    return [
      `種類に「親の種類」を持たせます。空いている値は、親から受け継ぎます。金と銀は硬さを書かずに、かたい(硬さ ${hardness})を親にしました。`,
      ...loaded.map((kind) => kind.parent
        ? `${kind.name}: 硬さが空いているので、親 ${kind.parent} の硬さ ${kind.hardness} を使います。点 ${kind.points} は自分で持っています。`
        : `${kind.name}: 親がないので、書いた値をそのまま使います。${kindLine(kind).trim()}。`),
    ];
  }
  const loaded = loadKinds(text);
  const frames = hitTrace(loaded, '@~#');
  return [
    `種類を、文字(1 行に 1 種類: 名前,記号,硬さ,点)から読みます。かたい の硬さは ${hardness} です。種類の値を変えるときは、この文字を変えるだけで、コードは変わりません。`,
    ...frames.map(({ frame, target, broken, drawn, score }) =>
      `${frame} フレーム目: 左から ${target + 1} 番目に当たりました。${broken ? '壊れました。' : ''}${drawn}  点 ${score}。${frame === frames.length ? `全部崩すのに ${frames.length} フレームかかりました。` : ''}`),
  ];
}

function renderData(stage: HTMLElement, index: number, hardness: number, parent: boolean) {
  const view = root(stage);
  const text = dataText(hardness, parent);
  const lines = text.split('\n');
  if (parent) {
    const loaded = loadWithParents(text);
    const at = index - 1;
    const source = box('文字のデータ(名前,記号,硬さ,点,親)', { sub: '上から 1 行ずつ読む' });
    source.append(list(lines.map((line, i) => ({ text: line, active: i === at })), '文字のデータ'));
    const made = box('読んだ種類', { active: index > 0, tone: 'value', sub: `${Math.max(0, Math.min(index, loaded.length))} 種類` });
    made.append(index > 0 ? list(loaded.slice(0, index).map((kind, i) => ({ text: kindLine(kind).trim(), active: i === at, tone: kind.parent ? 'value' : undefined })), '読んだ種類') : el('div', 'gpv-sub', '(まだ)'));
    view.append(row(source, made));
    view.append(arrow(loaded[at]?.parent ? `硬さは親 ${loaded[at]!.parent} から受け継ぐ` : '書いた値をそのまま使う'));
    return;
  }
  const loaded = loadKinds(text);
  const frames = hitTrace(loaded, '@~#');
  const frame = index > 0 ? frames[index - 1] : undefined;
  const source = box('文字のデータ(名前,記号,硬さ,点)', { sub: 'コードの外に置ける' });
  source.append(list(lines.map((line) => ({ text: line, tone: line.startsWith('かたい') ? 'value' : undefined })), '文字のデータ'));
  const made = box('読んだ種類', { sub: `${loaded.length} 種類` });
  made.append(list(loaded.map((kind) => ({ text: kindLine(kind).trim(), active: !!frame && kind.mark === '@~#'[frame.target] })), '読んだ種類'));
  view.append(row(source, made));
  view.append(blockCells(frame, '@~#', loaded, 'ブロックの並び @~#'));
  view.append(chips(badge(`点 ${frame?.score ?? 0}`, 'value'), badge(`全部で ${frames.length} フレーム`, 'neutral'), badge(frame ? `${frame.frame} フレーム目` : 'はじめ', 'accent')));
}

// ---- behavior ----------------------------------------------------------------------------------------

function behaviorNotes() {
  const frames = hitTrace(behaviorKinds, '#*@#', 3);
  return [
    `動きはコードの辞書 effects に「なし」と「爆発」だけを用意し、データには動きの名前を書きます。${unreadKind.name} は動き「${unreadKind.effect}」を書きましたが、コードに用意されていないので読めません。`,
    ...frames.map(({ frame, target, broken, alsoBroken, drawn, score }) =>
      `${frame} フレーム目: 左から ${target + 1} 番目に当たりました。${broken ? `壊れたので、動き「${behaviorKinds.find((kind) => kind.mark === '#*@#'[target])!.effect}」を名前で選んで呼びました。` : ''}${alsoBroken.length ? `爆発で、左から ${alsoBroken.map((i) => i + 1).join('・')} 番目も壊れました。` : ''}${drawn}  点 ${score}。`),
  ];
}

function renderBehavior(stage: HTMLElement, index: number) {
  const view = root(stage);
  const frames = hitTrace(behaviorKinds, '#*@#', 3);
  const frame = index > 0 ? frames[index - 1] : undefined;
  const effect = frame?.broken ? behaviorKinds.find((kind) => kind.mark === '#*@#'[frame.target])!.effect : undefined;
  const data = box('データ(名前,記号,硬さ,点,動き)', { sub: '動きは名前だけ' });
  data.append(list([...behaviorKinds.map((kind) => ({ text: `${kind.name},${kind.mark},${kind.hardness},${kind.points},${kind.effect}` })),
    { text: `${unreadKind.name},&,1,5,${unreadKind.effect}(読めない)`, tone: 'muted' as const }], 'データ'));
  const code = box('コードの辞書 effects', { active: !!effect, sub: effect ? `「${effect}」を呼んだ` : '名前 → 動き' });
  code.append(list([{ text: 'なし → 何もしない', active: effect === 'なし' }, { text: '爆発 → 両隣も壊す', active: effect === '爆発' }], 'effects'));
  view.append(row(data, code));
  view.append(blockCells(frame, '#*@#', behaviorKinds, 'ブロックの並び #*@#'));
  view.append(chips(badge(`点 ${frame?.score ?? 0}`, 'value'), ...frames.map((item) => badge(`${item.frame} フレーム目`, item === frame ? 'accent' : 'neutral'))));
}

// ---- module ------------------------------------------------------------------------------------------

const titles: Record<Kind, string> = {
  kinds: '種類の作り方',
  data: '文字から読む種類',
  behavior: '名前で選ぶ動き',
};

export default {
  title: '型オブジェクトの図',
  summary: 'ブロックの種類をサブクラスで作る場合と、種類のオブジェクトにする場合、文字のデータから種類を読む場合、親の種類から値を受け継ぐ場合、動きを名前で選ぶ場合を、ページの C# の例と同じブロックで 1 段ずつ確かめます。',
  mount(host, ctx, props = {}) {
    const kind = kindOf(kinds, props.kind, 'kinds');
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    let setup: ((controls: HTMLElement, reset: () => void) => void) | undefined;
    switch (kind) {
      case 'kinds': {
        const subclass = props.mode === 'subclass';
        notes = () => kindsNotes(subclass);
        render = (stage, step) => renderKinds(stage, step, subclass);
        break;
      }
      case 'data': {
        const parent = props.mode === 'parent';
        const state = { hardness: 3 };
        notes = () => dataNotes(state.hardness, parent);
        render = (stage, step) => renderData(stage, step, state.hardness, parent);
        setup = (controls, reset) => slider(controls, 'かたい の硬さ', 1, 4, 1, state.hardness, (value) => `${value}`, (value) => {
          state.hardness = value;
          reset();
        });
        break;
      }
      case 'behavior':
        notes = behaviorNotes;
        render = renderBehavior;
        break;
    }
    const summary = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    const title = typeof props.title === 'string' ? props.title : titles[kind];
    return mountPlayer(host, ctx, { title, summary, steps: notes, setup, render });
  },
} satisfies VizModule;
