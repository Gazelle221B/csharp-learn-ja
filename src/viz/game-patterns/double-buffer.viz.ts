// ゲームプログラミングのパターン 第3回(二重バッファー)の図です。
// 数はすべて model.ts で、ページの C# の例(code/game-patterns/03-double-buffer)と同じ手順で求めます。
//   screen  torn.cs(mode: single)と two-buffers.cs(mode: double)の、描きかけの画面と 2 枚の画面
//   lamps   lamps-one-array.cs(mode: one-array)と lamps-two-arrays.cs(mode: two-arrays)の電飾の列
//   swap    (front, back) = (back, front) で、変数が指す配列だけが入れ替わる様子
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, badge, box, cells, chips, el, kindOf, root, row } from './gp-lib';
import { arrowLeft, arrowRight, drawLamps, lampHistory, lampStart, lampsInPlace, partlyDrawn, readAfterRow } from './model';

const kinds = ['screen', 'lamps', 'swap'] as const;
type Kind = (typeof kinds)[number];

/** 5 行 7 列の画面を升で描きます。fresh の行は新しく書いた行として印を付けます。 */
function screenGrid(lines: readonly string[], label: string, fresh: (row: number) => boolean = () => false) {
  const node = el('div', 'gpv-screen');
  node.setAttribute('role', 'img');
  node.setAttribute('aria-label', `${label}: ${lines.join(' / ')}`);
  lines.forEach((line, rowIndex) => {
    for (const ch of line) {
      const pixel = el('span', 'gpv-pixel');
      if (ch === '#') pixel.dataset.on = '';
      if (fresh(rowIndex)) pixel.dataset.new = '';
      node.append(pixel);
    }
  });
  return node;
}

// ---- screen ------------------------------------------------------------------------------------------

const rows = arrowRight.length;

function screenNotes(double: boolean) {
  if (!double) {
    return [
      '画面は 1 枚だけです。はじめは左向きの矢印が出ています。描く係が、右向きの矢印を 1 行ずつ上から書いていきます。',
      ...arrowRight.map((_, r) => r === readAfterRow
        ? `${r + 1} 行目を書きました。ここで見る係が画面を読みます。上の ${r + 1} 行は右向き、下の ${rows - r - 1} 行は左向きの、どちらでもない絵が見えてしまいます。`
        : `${r + 1} 行目を書きました。${r < readAfterRow ? 'まだ書きかけです。' : '描き終わるまで、画面は混ざったままです。'}`),
    ];
  }
  return [
    '画面を 2 枚にします。見る係は front だけを、描く係は back だけを使います。front には左向きの矢印が出ています。',
    ...arrowRight.map((_, r) => r === readAfterRow
      ? `back の ${r + 1} 行目を書きました。ここで見る係が front を読みます。front は書き換えていないので、左向きの矢印がそのまま見えます。`
      : `back の ${r + 1} 行目を書きました。front はそのままです。`),
    '描き終わったので、front と back を入れ替えます。見る係が次に読む front は、描き終えた右向きの矢印です。',
  ];
}

function renderScreen(stage: HTMLElement, index: number, double: boolean) {
  const view = root(stage);
  const written = index - 1; // 書き終えた行(-1 はまだ何も書いていない)
  if (!double) {
    const now = written < 0 ? arrowLeft : partlyDrawn(Math.min(written, rows - 1));
    const card = box('画面(1 枚)', { active: index > 0, tone: written === readAfterRow ? 'warning' : undefined, sub: written < 0 ? '左向きの矢印' : `${written + 1} 行目まで書いた` });
    card.append(screenGrid(now, '画面', (r) => r <= written));
    const viewer = box('見る係', { tone: written === readAfterRow ? 'warning' : undefined, sub: written === readAfterRow ? 'この絵を読んでしまう' : '読むのは 2 行目を書いたとき' });
    viewer.append(el('div', 'gpv-big', written === readAfterRow ? '混ざった絵' : written > readAfterRow ? '(もう読んだ)' : '(まだ読まない)'));
    view.append(row(card, viewer));
    return;
  }
  const swapped = index > rows;
  const back = written < 0 ? Array<string>(rows).fill('.......') : arrowRight.map((line, r) => r <= written ? line : '.......');
  const frontLines = swapped ? arrowRight : arrowLeft;
  const front = box(swapped ? 'front(入れ替えた後)' : 'front(見せる)', { active: written === readAfterRow || swapped, tone: 'value', sub: swapped ? '右向きの矢印' : '左向きの矢印のまま' });
  front.append(screenGrid(frontLines, 'front'));
  const backCard = box(swapped ? 'back(次に書く)' : 'back(書く)', { active: index > 0 && !swapped, sub: swapped ? '前の絵が残っている' : `${Math.max(written + 1, 0)} 行目まで書いた` });
  backCard.append(screenGrid(swapped ? arrowLeft : back, 'back', (r) => !swapped && r <= written));
  view.append(row(front, backCard));
  view.append(arrow(swapped ? '⇄ front と back を入れ替えた' : written === readAfterRow ? '見る係は front を読む → 左向きのまま' : '描く係は back にだけ書く'));
}

// ---- lamps -------------------------------------------------------------------------------------------

function lampNotes(twoArrays: boolean) {
  if (!twoArrays) {
    const trace = lampsInPlace();
    return [
      `電飾の列 ${drawLamps(lampStart)} です。決まりは「両隣のうち、どちらか一方だけが点いていたら点く」。1 つの配列のまま、左から順に書き換えます。`,
      ...trace.map(({ index, left, right, lamps }) => {
        const on = lamps[index];
        const warn = index > 0 && trace[index - 1]!.lamps[index - 1] !== lampStart[index - 1] ? ' 左隣はもう書き換えた後の値です。' : '';
        return `${index + 1} 番目: 左は${left ? '点' : '消'}、右は${right ? '点' : '消'}なので、${on ? '点けます' : '消します'}。${warn}→ ${drawLamps(lamps)}`;
      }),
      `1 歩で ${drawLamps(trace.at(-1)!.lamps)} になりました。本当は ${drawLamps(lampHistory(1)[1]!)} になるはずです。書き換えたばかりの値を、右隣が読んでしまったからです。`,
    ];
  }
  const history = lampHistory();
  return [
    `1 つ前の様子 current だけを読み、次の様子 next にだけ書きます。はじめは ${drawLamps(history[0]!)} です。`,
    ...history.slice(1).map((lamps, step) => `${step + 1} 歩目: current の ${drawLamps(history[step]!)} から、全員分の next を書いてから入れ替えます。→ ${drawLamps(lamps)}`),
  ];
}

function renderLamps(stage: HTMLElement, index: number, twoArrays: boolean) {
  const view = root(stage);
  const count = lampStart.length;
  if (!twoArrays) {
    const trace = lampsInPlace();
    const at = Math.min(index - 1, count - 1);
    const now = index === 0 ? lampStart : trace[at]!.lamps;
    const card = box('lamps(1 つの配列)', { active: index > 0, tone: index > count ? 'warning' : undefined, sub: index === 0 ? 'はじめ' : index > count ? '1 歩目の結果' : `${at + 1} 番目を書いた` });
    card.append(cells(count, (i) => ({
      on: now[i], text: now[i] ? '*' : '',
      tone: index > 0 && i <= at && now[i] !== lampHistory(1)[1]![i] ? 'warning' : undefined,
      focus: index > 0 && index <= count && i === at,
    }), `lamps ${drawLamps(now)}`));
    const correct = box('正しい 1 歩目', { tone: 'value', sub: '全員が同時に決めた場合' });
    correct.append(cells(count, (i) => ({ on: lampHistory(1)[1]![i], text: lampHistory(1)[1]![i] ? '*' : '' }), `正しい 1 歩目 ${drawLamps(lampHistory(1)[1]!)}`));
    const pair = row(card, correct);
    pair.dataset.wide = '';
    view.append(pair);
    return;
  }
  const history = lampHistory();
  const step = index;
  const current = box(`current(${step === 0 ? 'はじめ' : `${step} 歩目`})`, { active: true, tone: 'value', sub: '読むだけ' });
  current.append(cells(count, (i) => ({ on: history[step]![i], text: history[step]![i] ? '*' : '' }), `current ${drawLamps(history[step]!)}`));
  const next = box('next(書くだけ)', { active: step < history.length - 1, sub: step < history.length - 1 ? `${step + 1} 歩目を書く` : '次に書く場所' });
  const upcoming = history[step + 1];
  next.append(cells(count, (i) => ({ on: !!upcoming?.[i], text: upcoming?.[i] ? '*' : '' }), upcoming ? `next ${drawLamps(upcoming)}` : 'next'));
  const pair = row(current, next);
  pair.dataset.wide = '';
  view.append(pair);
  view.append(chips(...history.map((lamps, at) => badge(`${at === 0 ? 'はじめ' : `${at} 歩目`} ${drawLamps(lamps)}`, at === step ? 'accent' : 'neutral'))));
}

// ---- swap --------------------------------------------------------------------------------------------

function swapNotes() {
  return [
    '配列は 2 つ(A と B)あり、変数 front は A を、back は B を指しています。front が見せる側です。',
    'back(B)に次の絵を書き終えました。この間、見る係は front(A)を読んでいるので、描きかけは見えません。',
    '(front, back) = (back, front) で入れ替えます。配列の中身は 1 文字も写していません。変わったのは「どちらの変数がどちらを指すか」だけです。',
    '次の周では、back(今は A)に書きます。A には 2 つ前の絵が残っていますが、全部書き直すので困りません。全部は書き直さないときは、残った古い絵に気を付けます。',
  ];
}

function renderSwap(stage: HTMLElement, index: number) {
  const view = root(stage);
  const swapped = index >= 2;
  const aLines = arrowLeft;
  const bLines = index >= 1 ? arrowRight : Array<string>(rows).fill('.......');
  const a = box('配列 A', { tone: 'value', active: !swapped, sub: swapped ? (index >= 3 ? 'back が指す(次に書く)' : 'back が指す') : 'front が指す(見せる)' });
  a.append(screenGrid(aLines, '配列 A'));
  const b = box('配列 B', { active: swapped, tone: swapped ? 'value' : undefined, sub: swapped ? 'front が指す(見せる)' : 'back が指す(書く)' });
  b.append(screenGrid(bLines, '配列 B', () => index === 1));
  view.append(row(a, b));
  view.append(chips(badge(`front → ${swapped ? 'B' : 'A'}`, 'value'), badge(`back → ${swapped ? 'A' : 'B'}`, 'accent')));
  view.append(arrow(index === 2 ? '⇄ 変数の行き先だけを入れ替える' : index === 3 ? '次は A に上書きする' : index === 1 ? 'back(B)に書く' : 'front(A)を見せる'));
}

// ---- module ------------------------------------------------------------------------------------------

const titles: Record<Kind, string> = {
  screen: '描きかけの画面と、2 枚の画面',
  lamps: '全員が同時に変わる電飾の列',
  swap: '入れ替えるのは、変数の行き先だけ',
};

export default {
  title: '二重バッファーの図',
  summary: '1 枚の画面に描くと描きかけが見えること、2 枚の画面を入れ替えると描き終えた絵だけが見えること、電飾の列を 1 つの配列と 2 つの配列で進めたときの違いを、ページの C# の例と同じ値で段階ごとに確かめます。',
  mount(host, ctx, props = {}) {
    const kind = kindOf(kinds, props.kind, 'screen');
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    switch (kind) {
      case 'screen': {
        const double = props.mode === 'double';
        notes = () => screenNotes(double);
        render = (stage, step) => renderScreen(stage, step, double);
        break;
      }
      case 'lamps': {
        const two = props.mode === 'two-arrays';
        notes = () => lampNotes(two);
        render = (stage, step) => renderLamps(stage, step, two);
        break;
      }
      case 'swap':
        notes = swapNotes;
        render = renderSwap;
        break;
    }
    const summary = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    const title = typeof props.title === 'string' ? props.title : titles[kind];
    return mountPlayer(host, ctx, { title, summary, steps: notes, render });
  },
} satisfies VizModule;
