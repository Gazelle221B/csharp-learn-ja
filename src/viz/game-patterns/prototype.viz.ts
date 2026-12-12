// ゲームプログラミングのパターン 第10回(プロトタイプ)の図です。
// 数はすべて prototype-model.ts で、ページの C# の例(code/game-patterns/10-prototype)と同じ手順で求めます。
//   stamp    prototype.cs(省略)と ex1.cs(mode: exercise)の、棚の見本を写して公園に置く様子
//   copy     shallow.cs(mode: shallow)と deep.cs(mode: deep)、ex2.cs(mode: exercise)の、飾りのリストまで写すかどうか
//   compare  compare.cs の、写した物と種類を指す物の違い
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, badge, box, cells, chips, el, kindOf, list, root, row } from './gp-lib';
import { compareAfterChange, decorate, drawPark, exercisePlacements, parkSize, place, placements, shelf, type Decorated, type Placement } from './prototype-model';

const kinds = ['stamp', 'copy', 'compare'] as const;
type Kind = (typeof kinds)[number];

function parkCells(line: string, focus: number | undefined, label: string) {
  return cells(parkSize, (i) => ({ text: line[i] === '.' ? '' : line[i], on: line[i] !== '.', focus: i === focus }), label);
}

// ---- stamp -------------------------------------------------------------------------------------------

function stampNotes(placements: Placement[], exercise: boolean) {
  const park = placements.map((placement) => place(placement));
  return [
    `${exercise ? '演習 1 の答えです。' : ''}棚に見本(プロトタイプ)の ちび(${shelf[0]!.size} 段)と のっぽ(${shelf[1]!.size} 段)を並べました。置くときは見本を with で写し、違う所だけを変えます。`,
    ...placements.map((placement, i) => {
      return `${placement.sample} を写して、位置 ${placement.x} に置きました${placement.size ? `。写してから、段の数も ${placement.size} に変えました` : ''}。公園: ${drawPark(park.slice(0, i + 1))}。`;
    }),
    `${placements.length} つ置いても、棚の ちび は位置 ${shelf[0]!.x}・${shelf[0]!.size} 段のままです。with は新しい雪だるまを作り、見本は変えません。`,
  ].map((text) => text.replace('。。', '。'));
}

function renderStamp(stage: HTMLElement, index: number, placements: Placement[]) {
  const view = root(stage);
  const park = placements.map((placement) => place(placement));
  const count = Math.min(index, placements.length);
  const current = index > 0 && index <= placements.length ? placements[index - 1] : undefined;
  view.append(row(...shelf.map((sample) => {
    const node = box(`棚の見本「${sample.name}」`, { active: current?.sample === sample.name, tone: index > placements.length ? 'value' : undefined, sub: `${sample.size} 段・位置 ${sample.x}` });
    node.append(el('div', 'gpv-big', `${sample.size} 段`));
    return node;
  })));
  view.append(arrow(current ? `${current.sample} with { X = ${current.x}${current.size ? `, Size = ${current.size}` : ''} }` : index > placements.length ? '見本は変わらない' : '↓ with で写す'));
  view.append(parkCells(drawPark(park.slice(0, count)), current?.x, '公園(段の数)'));
  view.append(chips(...park.map((snowman, i) => badge(`${snowman.name} 位置 ${snowman.x}`, i === index - 1 ? 'accent' : i < count ? 'value' : 'neutral'))));
}

// ---- copy --------------------------------------------------------------------------------------------

// shallow.cs・deep.cs は帽子 1 つと位置 2・5 にマフラー、演習 2(ex2.cs)は帽子と鼻、位置 1・6 に手袋。
interface CopyVariant { deep: boolean; items: string[]; xs: [number, number]; added: string; exercise: boolean }

const copyVariant = (mode: unknown): CopyVariant => mode === 'exercise'
  ? { deep: true, items: ['バケツの帽子', 'にんじんの鼻'], xs: [1, 6], added: '手袋', exercise: true }
  : { deep: mode === 'deep', items: ['バケツの帽子'], xs: [2, 5], added: 'マフラー', exercise: false };

function copyNotes(variant: CopyVariant) {
  const { deep, items, xs, added, exercise } = variant;
  const result = decorate(variant);
  const first = `${exercise ? '演習 2 の答えです。' : ''}見本「帽子つき」に、飾りのリスト(${items.join('・')})を持たせました。`;
  return [
    deep ? `${first}写すときは自分で書いた Copy を使い、リストも新しく作って中身を写します。` : `${first}写すときは with を使います。`,
    deep ? `位置 ${xs[0]} に写しました。Copy は新しいリスト B を作り、見本のリスト A の中身を写しました。` : `位置 ${xs[0]} に写しました。with はリストの中身を写さず、見本と同じリスト A を指します。`,
    deep ? `位置 ${xs[1]} にも写しました。このリストは C です。リストは 3 本あります。` : `位置 ${xs[1]} にも写しました。これも同じリスト A を指します。リストは 1 本しかありません。`,
    deep ? `右の写し(位置 ${xs[1]})のリスト C に${added}を足しました。見本と左の写しは、別のリストなので変わりません。`
      : `右の写し(位置 ${xs[1]})のリストに${added}を足しました。3 つとも同じリスト A を指しているので、見本にも左の写しにも${added}が付きました。`,
    exercise
      ? `${added}が付いたのは、右の写し(${result.right.items.join('・')})だけです。`
      : `見本と左の写しは同じリストを指す: ${result.sameList ? 'True' : 'False'}。`,
  ];
}

function renderCopy(stage: HTMLElement, index: number, variant: CopyVariant) {
  const { deep, added: addedItem } = variant;
  const view = root(stage);
  const before = decorate({ ...variant, added: '' });
  const after = decorate(variant);
  const added = index >= 3;
  const state = added ? after : before;
  const listName = (who: 'sample' | 'left' | 'right') => (!deep ? 'A' : who === 'sample' ? 'A' : who === 'left' ? 'B' : 'C');
  const card = (title: string, snowman: Decorated, who: 'sample' | 'left' | 'right', shown: boolean) => {
    const node = box(title, {
      active: (who === 'left' && index === 1) || (who === 'right' && (index === 2 || index === 3)),
      tone: shown ? (added && snowman.items.includes(addedItem) ? (who === 'right' ? 'value' : 'warning') : undefined) : 'muted',
      sub: shown ? `位置 ${snowman.x}・リスト ${listName(who)}` : 'まだ写していない',
    });
    node.append(shown ? list(snowman.items.filter(Boolean).map((text) => ({ text, active: added && text === addedItem && who === 'right' })), `${title}の飾り`) : el('div', 'gpv-sub', '(なし)'));
    return node;
  };
  view.append(row(card('見本', state.sample, 'sample', true), card('左の写し', state.left, 'left', index >= 1), card('右の写し', state.right, 'right', index >= 2)));
  const lists = deep ? Math.min(3, 1 + Math.min(index, 2)) : 1;
  view.append(chips(badge(`リストは ${lists} 本`, deep ? 'value' : 'warning'),
    badge(index >= 4 ? (variant.exercise ? `${addedItem}は右だけ` : `同じリストを指す: ${after.sameList ? 'True' : 'False'}`) : deep ? 'Copy で写す' : 'with で写す', index >= 4 ? 'accent' : 'neutral')));
}

// ---- compare -----------------------------------------------------------------------------------------

function compareNotes() {
  const result = compareAfterChange();
  return [
    '見本を写す形(この回)と、種類を指す形(第9回)を比べます。どちらも、1 段の ちび を 2 つ置きます。',
    '置き終えました。写した 2 つは、それぞれ段の数を自分で持っています。種類を指す 2 つは、種類のオブジェクトを 1 つ指しているだけです。',
    `棚の見本と種類を、後から ${result.sample} 段に変えました。写した雪だるまは ${result.copies.join(' 段と ')} 段のままで、種類を指す雪だるまは ${result.pointing.join(' 段と ')} 段になりました。`,
  ];
}

function renderCompare(stage: HTMLElement, index: number) {
  const view = root(stage);
  const result = compareAfterChange();
  const changed = index >= 2;
  const placed = index >= 1;
  const copies = box('写す(プロトタイプ)', { active: changed, sub: `棚の見本 ${changed ? result.sample : 1} 段` });
  copies.append(placed ? list(result.copies.map((size, i) => ({ text: `写し ${i + 1}: ${changed ? size : 1} 段(自分で持つ)`, tone: changed ? 'muted' as const : undefined })), '写した雪だるま') : el('div', 'gpv-sub', '(まだ置いていない)'));
  const pointing = box('種類を指す(型オブジェクト)', { active: changed, tone: changed ? 'value' : undefined, sub: `種類 ${changed ? result.kind : 1} 段` });
  pointing.append(placed ? list(result.pointing.map((size, i) => ({ text: `置いた物 ${i + 1}: ${changed ? size : 1} 段(種類を読む)`, tone: changed ? 'value' as const : undefined })), '種類を指す雪だるま') : el('div', 'gpv-sub', '(まだ置いていない)'));
  view.append(row(copies, pointing));
  view.append(arrow(changed ? '後から変えたのは、見本と種類だけ' : placed ? '置き終えた' : '↓'));
  view.append(chips(badge(changed ? '写した物は変わらない' : '置く前', changed ? 'warning' : 'neutral'), badge(changed ? '指す物は変わる' : `${index + 1} / 3`, changed ? 'value' : 'accent')));
}

// ---- module ------------------------------------------------------------------------------------------

const titles: Record<Kind, string> = {
  stamp: '見本を写して置く',
  copy: '飾りのリストまで写すか',
  compare: '写す物と、種類を指す物',
};

export default {
  title: 'プロトタイプの図',
  summary: '棚の見本を with で写して公園に置く様子と、リストを持つ見本を写したときに同じリストを指すか、後から見本を変えたときに写した物と種類を指す物がどう違うかを、ページの C# の例と同じ雪だるまで 1 段ずつ確かめます。',
  mount(host, ctx, props = {}) {
    const kind = kindOf(kinds, props.kind, 'stamp');
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    switch (kind) {
      case 'stamp': {
        const exercise = props.mode === 'exercise';
        const list = exercise ? exercisePlacements : placements;
        notes = () => stampNotes(list, exercise);
        render = (stage, step) => renderStamp(stage, step, list);
        break;
      }
      case 'copy': {
        const variant = copyVariant(props.mode);
        notes = () => copyNotes(variant);
        render = (stage, step) => renderCopy(stage, step, variant);
        break;
      }
      case 'compare':
        notes = compareNotes;
        render = renderCompare;
        break;
    }
    const summary = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    const title = typeof props.title === 'string' ? props.title : titles[kind];
    return mountPlayer(host, ctx, { title, summary, steps: notes, render });
  },
} satisfies VizModule;
