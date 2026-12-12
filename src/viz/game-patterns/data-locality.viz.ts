// ゲームプログラミングのパターン 第15回(データの局所性)の図です。
// 数はすべて data-locality-model.ts で、ページの C# の例(code/game-patterns/15-data-locality)と同じ手順で求めます。
//   pages  pages.cs の、32 枠を読む。スライダーで何枠おきに読むかを変える(1 と 8 が pages.cs の 2 つ)
//   rain   rain.cs(mode: class・struct)と columns.cs(mode: wide・narrow)の 1 フレーム目を、雨粒 1 個ずつ
//   copy   arrows.cs の、配列から取り出した物を書き換える(mode: class・struct)
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, badge, box, cells, chips, el, kindOf, list, root, row, slider } from './gp-lib';
import { columns, deskSize, pageSize, rain, readPlaces, type ReadResult } from './data-locality-model';

const kinds = ['pages', 'rain', 'copy'] as const;
type Kind = (typeof kinds)[number];

const markNames: Record<string, string> = { A: '矢印', d: '雨粒', s: 'しぶき', w: '8 つの値', y: 'Y', v: 'Speed' };

/** 机の上のプリント(最大 4 枚)を描きます。読んだ枠に印を付けます。 */
function desk(view: HTMLElement, pages: number[], marks: string[] | undefined, readNow: number[], tripPages: number[]) {
  const sheets = pages.map((page) => {
    const sheet = box(`プリント ${page}`, { active: readNow.some((place) => Math.floor(place / pageSize) === page), tone: tripPages.includes(page) ? 'warning' : undefined, sub: `枠 ${page * pageSize}〜${page * pageSize + pageSize - 1}${tripPages.includes(page) ? '・取ってきた' : ''}` });
    sheet.append(cells(pageSize, (i) => {
      const place = page * pageSize + i;
      return { text: marks ? marks[place] ?? '' : '', on: readNow.includes(place), focus: readNow.includes(place) };
    }, `プリント ${page} の 8 枠`));
    return sheet;
  });
  for (let i = pages.length; i < deskSize; i++) sheets.push(box('(空き)', { tone: 'muted', sub: '机の場所' }));
  const node = el('div', 'gpv-row');
  node.dataset.wide = '';
  node.append(...sheets);
  view.append(node);
}

// ---- pages -------------------------------------------------------------------------------------------

const groupSize = 4;

function pageGroups(step: number) {
  const { reads, trips } = readPlaces(step);
  const groups: ReadResult[][] = [];
  for (let i = 0; i < reads.length; i += groupSize) groups.push(reads.slice(i, i + groupSize));
  return { groups, trips };
}

function pagesNotes(step: number) {
  const { groups, trips } = pageGroups(step);
  let total = 0;
  return [
    `値の置き場は 8 枠で 1 枚のプリントです。1 枠を読むときは、その枠のプリントを 1 枚まるごと机に取ってきます。机には ${deskSize} 枚まで置け、あふれたら一番前に使った 1 枚を戻します。${step === 1 ? '並んだ枠' : `${step} 枠おき`}に 32 枠を読みます。`,
    ...groups.map((group, g) => {
      const newTrips = group.filter((read) => read.trip).length;
      total += newTrips;
      return `${g * groupSize + 1}〜${g * groupSize + group.length} 回目: 枠 ${group.map((read) => read.place).join('・')} を読みました。${newTrips ? `机になかったプリントを ${newTrips} 回取りに行きました。` : '全部、机にあるプリントで読めました。'}ここまでで取りに行った ${total} 回。`;
    }),
    `32 枠を読んで、取りに行ったのは ${trips} 回です。${step === 1 ? '並んだ枠は 8 枠ずつ同じプリントにあるので、取りに行く回数が少なくなります。' : step >= pageSize ? '読む枠がどれも別のプリントにあるので、読むたびに取りに行きました。' : ''}`,
  ];
}

function renderPages(stage: HTMLElement, index: number, step: number) {
  const view = root(stage);
  const { groups, trips } = pageGroups(step);
  const done = groups.slice(0, index).flat();
  const now = index > 0 && index <= groups.length ? groups[index - 1]! : [];
  const last = done.at(-1);
  desk(view, last?.desk ?? [], undefined, now.map((read) => read.place), now.filter((read) => read.trip).map((read) => read.page));
  view.append(arrow(now.length ? `↑ 読んだ枠 ${now.map((read) => read.place).join('・')}` : index > groups.length ? '↑ 32 枠を読み終えた' : '↑ 机はまだ空'));
  view.append(chips(badge(`読んだ ${done.length} 枠`, 'neutral'), badge(`取りに行った ${done.filter((read) => read.trip).length} 回`, 'warning'),
    ...(index > groups.length ? [badge(`合計 ${trips} 回`, 'value')] : [])));
}

// ---- rain --------------------------------------------------------------------------------------------

type RainMode = 'class' | 'struct' | 'wide' | 'narrow';

function rainResult(mode: RainMode) {
  if (mode === 'class' || mode === 'struct') {
    const result = rain(mode);
    return { ...result, perDrop: mode === 'class' ? 3 : 2 };
  }
  const result = columns(mode);
  return { ...result, perDrop: 2 };
}

const rainIntro: Record<RainMode, string> = {
  class: 'class の雨粒の配列には、雨粒を指す矢印(A)が 20 個並びます。雨粒(d、2 枠)は、作るたびに一緒に作ったしぶき(s、6 枠)と交互に置かれています。1 個を落とすには、矢印・Y・Speed の 3 枠を読みます。',
  struct: 'struct の雨粒の配列には、雨粒の値そのもの(d、1 個 2 枠)が 20 個ぶん並びます。1 個を落とすには、配列の中の Y と Speed の 2 枠を読みます。',
  wide: '雨粒の struct に、落とすときは使わない値まで 8 つ持たせました(w、1 個 8 枠)。落とすときに読むのは Y と Speed の 2 枠だけですが、1 個ぶんで 1 枚のプリントを使い切ります。',
  narrow: 'Y だけの配列(y)と Speed だけの配列(v)に分けました。落とすときに読む値だけが、すき間なく並びます。',
};

function rainNotes(mode: RainMode) {
  const result = rainResult(mode);
  let total = 0;
  return [
    rainIntro[mode],
    ...Array.from({ length: 20 }, (_, i) => {
      const reads = result.firstFrame.slice(i * result.perDrop, (i + 1) * result.perDrop);
      const trips = reads.filter((read) => read.trip).length;
      total += trips;
      return `1 フレーム目、${i + 1} 個目の雨粒: 枠 ${reads.map((read) => read.place).join('・')} を読みました。${trips ? `取りに行った ${trips} 回。` : '机にあるプリントで読めました。'}ここまでで ${total} 回。`;
    }),
    `1 フレーム目は ${result.perFrame[0]} 回、2・3 フレーム目は ${result.perFrame[1]} 回と ${result.perFrame[2]} 回、3 フレームで ${result.trips} 回取りに行きました。`,
  ];
}

function renderRain(stage: HTMLElement, index: number, mode: RainMode) {
  const view = root(stage);
  const result = rainResult(mode);
  const drop = Math.min(index, 20);
  const done = result.firstFrame.slice(0, drop * result.perDrop);
  const now = index > 0 && index <= 20 ? result.firstFrame.slice((index - 1) * result.perDrop, index * result.perDrop) : [];
  desk(view, done.at(-1)?.desk ?? [], result.marks, now.map((read) => read.place), now.filter((read) => read.trip).map((read) => read.page));
  const used = [...new Set(result.marks)];
  view.append(chips(...used.map((mark) => badge(`${mark} = ${markNames[mark]}`, 'neutral'))));
  view.append(chips(badge(index ? `${drop} 個目まで` : 'はじめ', 'accent'), badge(`取りに行った ${done.filter((read) => read.trip).length} 回`, 'warning'),
    ...(index > 20 ? [badge(`3 フレームで ${result.trips} 回`, 'value')] : [])));
}

// ---- copy --------------------------------------------------------------------------------------------

function copyNotes(byClass: boolean) {
  return byClass
    ? [
      'class の配列 classDrops には、3 つの雨粒を指す矢印が並びます。雨粒の Y は、配列の外の置き場にあります。',
      'ClassDrop picked = classDrops[0]; で取り出しました。写したのは矢印で、picked と classDrops[0] は同じ雨粒を指します。',
      'picked.Y = 5; で、指している雨粒の Y を 5 にしました。',
      'classDrops[0].Y を読むと 5 です。配列の中の矢印も、同じ雨粒を指しているからです。',
    ]
    : [
      'struct の配列 structDrops には、3 つの雨粒の値そのもの(Y)が並びます。',
      'StructDrop copy = structDrops[0]; で取り出しました。struct は値なので、copy は配列の中の値の写しです。',
      'copy.Y = 5; で、写しの Y を 5 にしました。配列の中の値は 0 のままです。',
      'structDrops[0].Y = 5; と、配列の中の値に直接書くと、5 になります。',
    ];
}

function renderCopy(stage: HTMLElement, index: number, byClass: boolean) {
  const view = root(stage);
  const inside = [index >= (byClass ? 2 : 3) ? 5 : 0, 0, 0];
  const taken = index >= 1;
  const picked = index >= 2 ? 5 : 0;
  const array = box(byClass ? 'classDrops(矢印の配列)' : 'structDrops(値の配列)', { tone: 'value', active: index === 3 });
  array.append(cells(3, (i) => (byClass ? { text: `→${i + 1}`, on: i === 0 && taken } : { text: String(inside[i]), on: i === 0 && index === 3, tone: i === 0 && index === 3 ? 'value' as const : undefined }), '配列の 3 つの枠'));
  if (byClass) {
    const drops = box('配列の外の雨粒', { sub: '矢印の先' });
    drops.append(list(inside.map((y, i) => ({ text: `雨粒 ${i + 1}: Y ${y}`, active: i === 0 && index >= 1 })), '雨粒'));
    const local = box('picked', { active: index === 2, sub: taken ? '矢印の写し' : '(まだない)', tone: taken ? undefined : 'muted' });
    local.append(el('div', 'gpv-big', taken ? '→1' : '—'));
    view.append(row(array, drops, local));
    view.append(arrow(taken ? '↑ 配列の →1 と picked は、同じ雨粒 1 を指す' : '↑ 配列には矢印だけが並ぶ'));
  } else {
    const local = box('copy', { active: index === 2, sub: taken ? '値の写し' : '(まだない)', tone: taken ? undefined : 'muted' });
    local.append(el('div', 'gpv-big', taken ? `Y ${picked}` : '—'));
    view.append(row(array, local));
    view.append(arrow(index === 3 ? '↑ 配列の中に直接書いた' : taken ? '↑ copy は配列とは別の値' : '↑ 配列に値そのものが並ぶ'));
  }
  view.append(chips(badge(`配列の 1 つ目の Y ${inside[0]}`, 'value'), badge(index === 0 ? 'はじめ' : `${index} 行目`, 'accent')));
}

// ---- module ------------------------------------------------------------------------------------------

const titles: Record<Kind, string> = {
  pages: 'プリントを机に取ってくる模型',
  rain: '雨粒の置き場',
  copy: '配列に並ぶ物',
};

export default {
  title: 'データの局所性の図',
  summary: '値の置き場を、8 枠で 1 枚のプリントにした模型で確かめます。並んだ枠を順に読む場合と飛び飛びに読む場合、class と struct の雨粒の配列、値ごとに分けた配列で、プリントを取りに行く回数をページの C# の例と同じ手順で数えます。',
  mount(host, ctx, props = {}) {
    const kind = kindOf(kinds, props.kind, 'pages');
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    let setup: ((controls: HTMLElement, reset: () => void) => void) | undefined;
    switch (kind) {
      case 'pages': {
        const state = { step: props.mode === 'spread' ? 8 : 1 };
        notes = () => pagesNotes(state.step);
        render = (stage, step) => renderPages(stage, step, state.step);
        setup = (controls, reset) => slider(controls, '何枠おきに読むか', 1, 8, 1, state.step, (value) => (value === 1 ? '並んだ枠' : `${value} 枠おき`), (value) => {
          state.step = value;
          reset();
        });
        break;
      }
      case 'rain': {
        const mode = kindOf(['class', 'struct', 'wide', 'narrow'] as const, props.mode, 'class');
        notes = () => rainNotes(mode);
        render = (stage, step) => renderRain(stage, step, mode);
        break;
      }
      case 'copy': {
        const byClass = props.mode !== 'struct';
        notes = () => copyNotes(byClass);
        render = (stage, step) => renderCopy(stage, step, byClass);
        break;
      }
    }
    const summary = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    const title = typeof props.title === 'string' ? props.title : titles[kind];
    return mountPlayer(host, ctx, { title, summary, steps: notes, setup, render });
  },
} satisfies VizModule;
