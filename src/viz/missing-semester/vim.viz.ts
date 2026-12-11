// Missing Semester 第5回(エディター Vim)の図です。
// カーソルの位置と書き換えた結果は、vim/press.sh でキーを Vim に流し込んで記録した本物の出力から読みます。
// press.sh は、カーソルのある 1 文字を [ ] で囲んで出します。
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { type Step, badge, box, command, el, lines, need, root, text } from './tools-lib';

const kinds = ['modes', 'motion', 'operator'] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  modes: 'Vim のモードと、移り変わるキー',
  motion: '動き(motion)で、カーソルがどこからどこへ動くか',
  operator: '操作(operator)+ 動きで、どこが消えて何が入るか',
};

/** bash press.sh 'キー' ファイル のキーを取り出します。 */
function keysOf(step: Step) {
  return step.cmd.match(/press\.sh '(.*)' \S+$/)?.[1] ?? '';
}

interface Screen { lines: string[]; row: number; col: number }

/** press.sh の出力から、中身とカーソルの位置を読み取ります。 */
function readScreen(out: string): Screen {
  const all = out.replace(/\n$/, '').split('\n');
  let row = -1;
  let col = -1;
  const plain = all.map((line, index) => {
    const match = line.match(/\[(.?)\]/);
    if (!match || row !== -1) return line;
    row = index;
    col = match.index!;
    return line.slice(0, col) + match[1] + line.slice(col + match[0].length);
  });
  if (row === -1) throw new Error(`カーソルの印がありません: ${out}`);
  return { lines: plain, row, col };
}

function keyChips(keys: string) {
  const node = el('div', 'msv-route');
  node.append(el('span', 'msv-sub', '押すキー:'));
  for (const key of keys.match(/<[^>]+>|./g) ?? []) node.append(el('span', 'msv-key', key));
  return node;
}

interface CharMarks {
  cursor?: [number, number];
  from?: [number, number];
  pass?: { row: number; from: number; to: number };
  removed?: { row: number; from: number; to: number };
  inserted?: { row: number; from: number; to: number };
  gone?: number;
}

/** 文字を 1 つずつ升目にして、カーソルや消える所に印を付けます。 */
function chars(content: string[], marks: CharMarks) {
  const pre = el('div', 'msv-chars');
  content.forEach((line, row) => {
    const node = el('span', 'msv-line');
    if (marks.gone === row) node.dataset.gone = '';
    const width = Math.max(line.length, marks.cursor?.[0] === row ? marks.cursor[1] + 1 : 0);
    for (let col = 0; col < Math.max(width, 1); col++) {
      const ch = el('span', 'msv-ch', line[col] ?? ' ');
      const inside = (range?: { row: number; from: number; to: number }) => range && range.row === row && col >= range.from && col < range.to;
      if (inside(marks.pass)) ch.dataset.pass = '';
      if (inside(marks.removed)) ch.dataset.removed = '';
      if (inside(marks.inserted)) ch.dataset.inserted = '';
      if (marks.from && marks.from[0] === row && marks.from[1] === col) ch.dataset.from = '';
      if (marks.cursor && marks.cursor[0] === row && marks.cursor[1] === col) ch.dataset.cursor = '';
      node.append(ch);
    }
    pre.append(node);
  });
  return pre;
}

// ---- modes -------------------------------------------------------------------------------------------

const modeNames = ['ノーマル', '挿入', 'ビジュアル', 'コマンドライン'] as const;
const modeText: Record<(typeof modeNames)[number], string> = {
  ノーマル: '文字キーは命令。開いた直後はここ',
  挿入: '打った文字がそのまま入る',
  ビジュアル: '動きで範囲を選ぶ',
  コマンドライン: ': の後に命令を打つ',
};

interface ModeStep { mode: (typeof modeNames)[number]; keys: string; screen?: Step; note: string; result?: Step }

function modeSteps(insert: Step[], quit: Step[]): ModeStep[] {
  const original = quit[0]!.out.trim();
  return [
    { mode: 'ノーマル', keys: '', note: `vim memo.txt で開いた直後は、ノーマルモードです。中身は「${original}」で、カーソルは 1 文字目にあります。ここで文字キーを押すと、文字は入らず、命令として動きます。` },
    { mode: '挿入', keys: keysOf(insert[0]!).replace(/<Esc>$/, ''), note: 'i を押すと挿入モードに入ります。ここからは、打った文字がカーソルの前にそのまま入ります。画面の下に「-- INSERT --」(日本語の環境では「-- 挿入 --」)と出ます。' },
    { mode: 'ノーマル', keys: keysOf(insert[0]!), screen: insert[0], note: `Esc でノーマルモードに戻ります。中身は「${readScreen(insert[0]!.out).lines[0]}」になり、カーソルは最後に打った文字の上に戻りました。迷ったら、まず Esc です。` },
    { mode: '挿入', keys: keysOf(insert[1]!), screen: insert[1], note: `挿入モードへの入り方は i だけではありません。A は行の終わりから、o は下に新しい行を作ってから入ります。「${keysOf(insert[1]!)}」の結果がこれです。` },
    { mode: 'ノーマル', keys: keysOf(quit[1]!), screen: quit[1], note: `: を押すと、画面の下で命令を打つモード(コマンドライン)になり、Enter で命令が動いて、ノーマルモードに戻ります。:q は「閉じる」ですが、保存していない変更があると閉じません(E37 の知らせが出ます)。press.sh の記録でも Vim は開いたままで、終了コードは ${quit[1]!.status} でした。` },
    { mode: 'コマンドライン', keys: keysOf(quit[2]!), result: quit[3], note: `:q! は「変更を捨てて閉じる」です。閉じた後に cat で見ると、中身は「${quit[3]!.out.trim()}」のままでした。` },
    { mode: 'コマンドライン', keys: keysOf(quit[4]!), result: quit[5], note: `:wq は「保存(write)して閉じる(quit)」です。cat で見ると「${quit[5]!.out.trim()}」に変わっていました。` },
  ];
}

function renderModes(stage: HTMLElement, step: number, data: ModeStep[], quit: Step[]) {
  const view = root(stage);
  const current = data[step]!;
  const states = el('div', 'msv-states');
  for (const name of modeNames) {
    const node = box(`${name}モード`, { sub: modeText[name], active: name === current.mode });
    if (name === '挿入') node.append(el('div', 'msv-sub', '入る: i・A・o ／ 戻る: Esc'));
    if (name === 'ビジュアル') node.append(el('div', 'msv-sub', '入る: v ／ 戻る: Esc'));
    if (name === 'コマンドライン') node.append(el('div', 'msv-sub', '入る: : ／ 戻る: Enter か Esc'));
    if (name === current.mode) node.append(badge('今ここ'));
    states.append(node);
  }
  view.append(states);
  if (current.keys) view.append(keyChips(current.keys));
  const file = box(current.result ? 'Vim を閉じた後の memo.txt(cat)' : '画面の中身', { tone: current.result ? 'value' : undefined });
  if (current.result) {
    file.append(lines(current.result.out));
  } else if (current.screen) {
    const screen = readScreen(current.screen.out);
    file.append(chars(screen.lines, { cursor: [screen.row, screen.col] }));
  } else if (step === 1) {
    // Esc を押す前は、カーソルは打った文字の次にあります(記録した結果の 1 つ右)。
    const typed = readScreen(data[2]!.screen!.out);
    file.append(chars(typed.lines, { inserted: { row: typed.row, from: 0, to: typed.col + 1 }, cursor: [typed.row, typed.col + 1] }));
    file.append(el('div', 'msv-sub', '打っている途中。緑の所が打った文字です'));
  } else {
    file.append(chars([quit[0]!.out.trim()], { cursor: [0, 0] }));
  }
  view.append(file);
}

// ---- motion ------------------------------------------------------------------------------------------

const motionText: Record<string, string> = {
  w: 'w は、次の言葉の頭へ動きます。',
  www: 'w を 3 回押すと、言葉を 3 つ進みます。',
  '3w': '3w のように回数を先に押すと、w を 3 回押したのと同じ所へ動きます。',
  e: 'e は、今の言葉の終わりへ動きます。',
  $: '$ は、行の終わりへ動きます。',
  $b: '$ で行の終わりへ行き、b で 1 つ前の言葉の頭へ戻ります。',
  j: 'j は 1 行下へ動きます(k は上、h は左、l は右)。',
  'jf(': 'j で下の行へ行き、f( で、その行の次の ( の上へ跳びます。',
  'jt(': 't( は ( の 1 つ手前で止まります。f と t は、後で操作と組み合わせると便利です。',
  'jf(%': 'f( で ( に乗ってから % を押すと、対になる ) へ跳びます。',
  G: 'G は最後の行へ動きます(gg で最初の行へ戻ります)。',
};

function motionNotes(s: Step[]) {
  return s.map((step) => {
    const keys = keysOf(step);
    const screen = readScreen(step.out);
    const word = screen.lines[screen.row]!.slice(screen.col).match(/^\S*/)?.[0] ?? '';
    return `「${keys}」: ${motionText[keys] ?? ''}カーソルは ${screen.row + 1} 行目の ${screen.col + 1} 文字目(${word || '空白'} の頭)に来ました。`;
  });
}

function renderMotion(stage: HTMLElement, step: number, s: Step[]) {
  const view = root(stage);
  const current = s[step]!;
  const screen = readScreen(current.out);
  view.append(command(current), keyChips(keysOf(current)));
  const pass = screen.row === 0 ? { row: 0, from: 0, to: screen.col } : undefined;
  const file = box('words.txt(1 行目の頭から押す)', { active: true });
  file.append(chars(screen.lines, { from: [0, 0], cursor: [screen.row, screen.col], pass }));
  const legend = el('div', 'msv-route');
  legend.append(el('span', 'msv-sub', '点線の枠: 押す前 ／ 塗った升: 押した後 ／ 薄い色: 通った所'));
  file.append(legend);
  view.append(file);
}

// ---- operator ----------------------------------------------------------------------------------------

interface Edit { removedRow?: number; removed?: { row: number; from: number; to: number }; inserted?: { row: number; from: number; to: number }; after: Screen }

function compare(source: string[], step: Step): Edit {
  const after = readScreen(step.out);
  if (after.lines.length < source.length) {
    const gone = source.findIndex((line, index) => line !== after.lines[index]);
    return { removedRow: gone, after };
  }
  const row = source.findIndex((line, index) => line !== after.lines[index]);
  if (row === -1) return { after };
  const a = source[row]!;
  const b = after.lines[row]!;
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let end = 0;
  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
  return {
    removed: { row, from: start, to: a.length - end },
    inserted: b.length - end > start ? { row, from: start, to: b.length - end } : undefined,
    after,
  };
}

const operatorText: Record<string, string> = {
  dw: 'd は「消す」操作で、後ろに動きを書くと、カーソルからその動きの行き先の手前までを消します。dw は次の言葉の頭まで。',
  d3w: 'd3w は「3 つ先の言葉の頭まで」を消します。回数は動きの側に付けます。',
  d$: 'd$ は行の終わりまでを消します。',
  dd: 'dd のように同じ文字を 2 回押すと、行ごと消します。',
  x: 'x は、カーソルの 1 文字を消します。',
  d3wu: 'u は、直前の変更を取り消します(元に戻す)。消した 3 つの言葉が戻りました。',
  'cwONE<Esc>': 'c は「消して、そのまま挿入モードに入る」操作です。cw で 1 つの言葉を打ち替えます。',
  'jci"Hi<Esc>': 'ci" は「\" の内側(inner)を打ち替える」です。カーソルが \" の外にあっても、行の中で見つけて動きます。',
  'jdi(': 'di( は ( ) の内側だけを消します。',
  'jda(': 'da( は ( ) ごと(around)消します。',
};

function operatorNotes(source: string[], s: Step[]) {
  return s.map((step) => {
    const keys = keysOf(step);
    const edit = compare(source, step);
    const removed = edit.removedRow !== undefined ? `${edit.removedRow + 1} 行目がまるごと消えました。`
      : edit.removed && edit.removed.to > edit.removed.from ? `「${source[edit.removed.row]!.slice(edit.removed.from, edit.removed.to)}」が消え${edit.inserted ? `、「${edit.after.lines[edit.inserted.row]!.slice(edit.inserted.from, edit.inserted.to)}」が入り` : ''}ました。`
        : '中身は開いたときと同じです。';
    return `「${keys}」: ${operatorText[keys] ?? ''}${removed}`;
  });
}

function renderOperator(stage: HTMLElement, step: number, source: string[], s: Step[]) {
  const view = root(stage);
  const current = s[step]!;
  const edit = compare(source, current);
  view.append(command(current), keyChips(keysOf(current)));
  const row = el('div', 'msv-row');
  const before = box('押す前', { tone: 'warning' });
  before.append(chars(source, { removed: edit.removed, gone: edit.removedRow, from: edit.removed ? [edit.removed.row, 0] : undefined }));
  const after = box('押した後', { tone: 'value', active: true });
  after.append(chars(edit.after.lines, { inserted: edit.inserted, cursor: [edit.after.row, edit.after.col] }));
  row.append(before, after);
  view.append(row);
}

// ---- module ------------------------------------------------------------------------------------------

export default {
  title: 'Vim の図',
  summary: 'Vim のモードの移り変わり、動きでカーソルが動く所、操作と動きを組み合わせて消える範囲を、キーを流し込んで記録した本物の結果で段階ごとに確かめます。',
  mount(host, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'modes';
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    switch (kind) {
      case 'modes': {
        const insert = need(props.insert as Step[] | undefined, 2, kind);
        const quit = need(props.steps as Step[] | undefined, 6, kind);
        const data = modeSteps(insert, quit);
        notes = () => data.map(({ note }) => note);
        render = (stage, step) => renderModes(stage, step, data, quit);
        break;
      }
      case 'motion': {
        const data = need(props.steps as Step[] | undefined, 3, kind);
        notes = () => motionNotes(data);
        render = (stage, step) => renderMotion(stage, step, data);
        break;
      }
      case 'operator': {
        const source = text(props.source, kind).replace(/\n$/, '').split('\n');
        const data = need(props.steps as Step[] | undefined, 3, kind);
        notes = () => operatorNotes(source, data);
        render = (stage, step) => renderOperator(stage, step, source, data);
        break;
      }
    }
    const description = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    return mountPlayer(host, ctx, { title: titles[kind], summary: description, steps: notes, render: (stage, step) => render(stage, step) });
  },
} satisfies VizModule;
