// ゲームプログラミングのパターン 第13回(フライウェイト)の図です。
// 数はすべて flyweight-model.ts で、ページの C# の例(code/game-patterns/13-flyweight)と同じ手順で求めます。
//   tank   copies.cs(mode: copies)と shared.cs(mode: shared)の、絵の枚数。スライダーでメダカの数を変える
//          mode: swim で shared.cs の後半、mode: exercise で ex2.cs の泳ぎ
//   shelf  shelf.cs の棚(省略)と、ex1.cs の頼む順(mode: exercise)
//   pale   readonly.cs の、分け合う種類を書き換える(mode: open)と、魚の値を変える(mode: own)
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, badge, box, cells, chips, el, kindOf, list, root, row, slider } from './gp-lib';
import {
  exerciseOrder, exerciseSwimmers, goldfish, medaka, paleTrace, sharedSwimmers, shelfOrder, shelfTrace,
  shrimp, swimTrace, tankCounts, type FishKind, type Swimmer,
} from './flyweight-model';

const kinds = ['tank', 'shelf', 'pale'] as const;
type Kind = (typeof kinds)[number];

/** 5 文字 × 3 行の絵を描きます。 */
function picture(kind: FishKind) {
  const rows = kind.rows;
  return el('pre', 'gpv-pic', `${rows.slice(0, 5)}\n${rows.slice(5, 10)}\n${rows.slice(10, 15)}`);
}

// ---- tank --------------------------------------------------------------------------------------------

interface TankStep { medaka: number; goldfish: number; text: string }

function tankSteps(medakaCount: number): TankStep[] {
  return [
    { medaka: 0, goldfish: 0, text: 'はじめ' },
    { medaka: 1, goldfish: 0, text: 'メダカ 1 匹目' },
    { medaka: 2, goldfish: 0, text: 'メダカ 2 匹目' },
    { medaka: medakaCount, goldfish: 0, text: `メダカ ${medakaCount} 匹目まで` },
    { medaka: medakaCount, goldfish: 1, text: '金魚 1 匹目' },
    { medaka: medakaCount, goldfish: 20, text: '金魚 20 匹目まで' },
  ];
}

function tankNotes(shared: boolean, medakaCount: number) {
  const first = shared
    ? '種類 FishKind を、メダカと金魚で 1 つずつ作り、絵は種類に持たせます。魚は「どの種類か」と、自分の位置 X だけを持ちます。'
    : '魚 Fish が、自分の絵 Picture を 1 枚ずつ作って持ちます。絵は 5 文字 × 3 行の 15 文字です。';
  return [first, ...tankSteps(medakaCount).slice(1).map(({ medaka: m, goldfish: g, text }) => {
    const { fish, pictures, letters } = tankCounts(m, g, shared);
    const how = shared
      ? (g === 1 || (m === 1 && g === 0) ? '初めての種類なので、絵を 1 枚作りました。' : '同じ種類を指すだけなので、絵は増えません。')
      : '魚を 1 匹入れるたびに、同じ絵でも 1 枚作ります。';
    return `${text}: ${how}魚 ${fish} 匹、作った絵 ${pictures} 枚、絵の文字の合計 ${letters}。`;
  })];
}

function renderTank(stage: HTMLElement, index: number, shared: boolean, medakaCount: number) {
  const view = root(stage);
  const step = tankSteps(medakaCount)[index]!;
  const { fish, pictures, letters } = tankCounts(step.medaka, step.goldfish, shared);
  const fishBox = box('水槽の魚', { sub: step.text, active: index > 0 });
  fishBox.append(list([
    { text: `メダカ ${step.medaka} 匹`, active: index > 0 && step.goldfish === 0 },
    { text: `金魚 ${step.goldfish} 匹`, active: step.goldfish > 0 },
  ], '水槽の魚'));
  const pictureBox = box(shared ? '種類が持つ絵' : '魚が 1 枚ずつ持つ絵', { tone: 'value', sub: `${pictures} 枚` });
  const shown: HTMLElement[] = [];
  if (shared) {
    if (step.medaka > 0) shown.push(picture(medaka), el('div', 'gpv-sub', `メダカ ${step.medaka} 匹が指す`));
    if (step.goldfish > 0) shown.push(picture(goldfish), el('div', 'gpv-sub', `金魚 ${step.goldfish} 匹が指す`));
  } else {
    const drawn = Math.min(pictures, 3);
    for (let i = 0; i < drawn; i++) shown.push(picture(i < step.medaka ? medaka : goldfish));
    if (pictures > drawn) shown.push(el('div', 'gpv-sub', `…ほかに ${pictures - drawn} 枚`));
  }
  pictureBox.append(...(shown.length ? shown : [el('div', 'gpv-sub', '(まだない)')]));
  view.append(row(fishBox, pictureBox));
  view.append(chips(badge(`魚 ${fish} 匹`, 'neutral'), badge(`絵 ${pictures} 枚`, 'value'), badge(`文字 ${letters}`, 'accent')));
}

// ---- swim --------------------------------------------------------------------------------------------

function swimSetup(exercise: boolean) {
  return exercise ? { start: exerciseSwimmers, width: 10 } : { start: sharedSwimmers, width: 12 };
}

function swimNotes(exercise: boolean) {
  const { start, width } = swimSetup(exercise);
  const lines = swimTrace(start, width, 3);
  const kindsUsed = [...new Set(start.map((fish) => fish.kind))];
  return [
    `魚は位置 X だけを持ち、速さは種類から読みます。${kindsUsed.map((kind) => `${kind.name}の速さは ${kind.speed}`).join('、')}です。水槽は ${width} マスで、右端を越えたら左端に戻ります。`,
    ...lines.map((line, i) => `${i + 1} フレーム目: どの魚も X に種類の速さを足しました。${line}`),
  ];
}

function swimState(start: Swimmer[], width: number, frame: number) {
  const fishes = start.map((fish) => ({ ...fish }));
  for (let i = 0; i < frame; i++) for (const fish of fishes) fish.x = (fish.x + fish.kind.speed) % width;
  return fishes;
}

function renderSwim(stage: HTMLElement, index: number, exercise: boolean) {
  const view = root(stage);
  const { start, width } = swimSetup(exercise);
  const fishes = swimState(start, width, index);
  const kindsUsed = [...new Set(start.map((fish) => fish.kind))];
  view.append(row(...kindsUsed.map((kind) => {
    const node = box(`種類「${kind.name}」`, { tone: 'value', sub: `速さ ${kind.speed}・記号 ${kind.mark}` });
    const mine = fishes.flatMap((fish, i) => (fish.kind === kind ? [`${i + 1} 匹目`] : []));
    node.append(picture(kind), el('div', 'gpv-sub', `指す魚: ${mine.join('・')}`));
    return node;
  })));
  view.append(arrow('↓ 魚は種類を指し、位置だけを自分で持つ'));
  view.append(cells(width, (i) => {
    const at = fishes.findIndex((fish) => fish.x === i);
    return at < 0 ? {} : { text: fishes[at]!.kind.mark, on: true, focus: index > 0 };
  }, `水槽 ${width} マス`));
  view.append(chips(...fishes.map((fish, i) => badge(`${i + 1} 匹目 X ${fish.x}`, 'neutral')), badge(index ? `${index} フレーム目` : 'はじめ', 'accent')));
}

// ---- shelf -------------------------------------------------------------------------------------------

/** shelf.cs は 100 回頼むので、変わり目の回だけを段にします。 */
const shelfPicks = [1, 2, 80, 81, 100];

function shelfSteps(exercise: boolean) {
  const trace = shelfTrace(exercise ? exerciseOrder : shelfOrder);
  return exercise ? trace : shelfPicks.map((asked) => trace[asked - 1]!);
}

function shelfNotes(exercise: boolean) {
  const steps = shelfSteps(exercise);
  return [
    `棚 KindShelf は、作り方(レシピ)をメダカ・金魚・エビの 3 つ持ちます。種類は、初めて頼まれたときに作り、2 回目からは作ってある種類を返します。${exercise ? '演習 1 では 10 匹ぶん頼みます。' : '水槽にはメダカ 80 匹と金魚 20 匹を入れるので、100 回頼みます。'}`,
    ...steps.map(({ name, made, madeSoFar, asked }) => `${asked} 回目: ${name}を頼みました。${made ? 'まだないので、作り方から作って棚にしまいました。' : '作ってあるので、それを返しました。'}作った種類は ${madeSoFar.length} つ(${madeSoFar.join('・')})です。${!exercise && asked === 100 ? 'エビは頼まれなかったので、作っていません。' : ''}`),
  ];
}

function renderShelf(stage: HTMLElement, index: number, exercise: boolean) {
  const view = root(stage);
  const steps = shelfSteps(exercise);
  const step = index > 0 ? steps[index - 1] : undefined;
  const made = step?.madeSoFar ?? [];
  const recipes = box('作り方(レシピ)', { sub: '3 種類' });
  recipes.append(list([medaka, goldfish, shrimp].map((kind) => ({
    text: `${kind.name}(${kind.mark})`, active: step?.name === kind.name && step.made, tone: made.includes(kind.name) ? undefined : 'muted' as const,
  })), '作り方'));
  const shelf = box('作ってある種類', { active: !!step && !step.made, tone: 'value', sub: `${made.length} つ` });
  shelf.append(made.length
    ? list(made.map((name) => ({ text: name, active: step?.name === name })), '作ってある種類')
    : el('div', 'gpv-sub', '(まだない)'));
  view.append(row(recipes, shelf));
  view.append(arrow(step ? `${step.asked} 回目: ${step.name} → ${step.made ? '作る' : '作ってある物を返す'}` : '↓ 頼まれるのを待つ'));
  view.append(chips(badge(`頼んだ ${step?.asked ?? 0} 回`, 'neutral'), badge(`作った ${made.length} つ`, 'value')));
}

// ---- pale --------------------------------------------------------------------------------------------

function paleNotes(open: boolean) {
  const { open: shared, own } = paleTrace();
  const result = open ? shared : own;
  return [
    'メダカ 2 匹と金魚 1 匹がいます。メダカの 2 匹は、同じ種類「メダカ」(色 茶)を指しています。2 匹目のメダカだけを白くしたい、とします。',
    open
      ? '2 匹目の魚から種類をたどり、種類の Color を 白 に書き換えました。種類は分け合っているので、書いたのは 1 か所です。'
      : '2 匹目の魚の値 Pale を true にしました。種類の Color は get しかないので、書き換えられません。',
    ...result.map(({ name, color }, i) => `${i + 1} 匹目の ${name}は ${color} に描かれます。${open && name === 'メダカ' && i === 0 ? '同じ種類を指しているので、白くするつもりのなかった 1 匹目まで白くなりました。' : ''}`),
  ];
}

function renderPale(stage: HTMLElement, index: number, open: boolean) {
  const view = root(stage);
  const { open: shared, own } = paleTrace();
  const changed = index >= 1;
  const shown = index >= 2 ? (open ? shared : own).slice(0, index - 1) : [];
  const kindBox = box('種類「メダカ」', { tone: open && changed ? 'warning' : 'value', active: open && index === 1, sub: open ? 'Color { get; set; }' : 'Color { get; }(書き換えられない)' });
  kindBox.append(el('div', 'gpv-big', `色 ${open && changed ? '白' : '茶'}`));
  const fishBox = box('魚', { active: !open && index === 1, sub: open ? '種類を指す' : '種類を指し、Pale を持つ' });
  fishBox.append(list(['メダカ', 'メダカ', '金魚'].map((name, i) => ({
    text: `${i + 1} 匹目 ${name}${!open && i === 1 && changed ? '(Pale)' : ''}`,
    active: i === 1 && index === 1,
    tone: shown[i] && shown[i]!.color === '白' && i === 0 ? 'warning' as const : undefined,
  })), '魚'));
  view.append(row(fishBox, kindBox));
  view.append(arrow(index === 0 ? '↓ 2 匹目だけを白くしたい' : index === 1 ? (open ? '↓ 分け合う種類を書き換えた' : '↓ 魚の値だけを変えた') : `↓ ${index - 1} 匹目を描く`));
  view.append(cells(3, (i) => {
    const item = shown[i];
    return item ? { text: item.color, on: true, tone: item.color === '白' ? (open && i === 0 ? 'warning' : 'value') : undefined } : {};
  }, '描いた色'));
}

// ---- module ------------------------------------------------------------------------------------------

const titles: Record<Kind, string> = {
  tank: '水槽の魚と絵',
  shelf: '種類の棚',
  pale: '分け合う種類を書き換えると',
};

export default {
  title: 'フライウェイトの図',
  summary: '魚ごとに絵を作る場合と種類ごとに 1 枚にする場合の枚数、種類を指して泳ぐ魚、要るときに種類を作る棚、分け合う種類を書き換えたときの困りごとを、ページの C# の例と同じ水槽で 1 段ずつ確かめます。',
  mount(host, ctx, props = {}) {
    const kind = kindOf(kinds, props.kind, 'tank');
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    let setup: ((controls: HTMLElement, reset: () => void) => void) | undefined;
    switch (kind) {
      case 'tank': {
        if (props.mode === 'swim' || props.mode === 'exercise') {
          const exercise = props.mode === 'exercise';
          notes = () => swimNotes(exercise);
          render = (stage, step) => renderSwim(stage, step, exercise);
          break;
        }
        const shared = props.mode === 'shared';
        const state = { medaka: 80 };
        notes = () => tankNotes(shared, state.medaka);
        render = (stage, step) => renderTank(stage, step, shared, state.medaka);
        setup = (controls, reset) => slider(controls, 'メダカの数', 10, 80, 10, state.medaka, (value) => `${value} 匹`, (value) => {
          state.medaka = value;
          reset();
        });
        break;
      }
      case 'shelf': {
        const exercise = props.mode === 'exercise';
        notes = () => shelfNotes(exercise);
        render = (stage, step) => renderShelf(stage, step, exercise);
        break;
      }
      case 'pale': {
        const open = props.mode === 'open';
        notes = () => paleNotes(open);
        render = (stage, step) => renderPale(stage, step, open);
        break;
      }
    }
    const summary = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    const title = typeof props.title === 'string' ? props.title : titles[kind];
    return mountPlayer(host, ctx, { title, summary, steps: notes, setup, render });
  },
} satisfies VizModule;

