// Missing Semester 第11回(AI エージェントとコーディング)の図です。
// エージェントの言葉は、例のフォルダに置いた「例」のファイル(このサイトで書いたもの)から読み、図でも例と断ります。
// コマンドの結果(テスト・差分・戻した後の様子)は、sessions.json に記録した本物の出力から読みます。
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { type Step, arrow, badge, box, command, el, lines, need, root, tally, text } from './tools-lib';
import './practice-viz.css';

const kinds = ['loop', 'context', 'review'] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  loop: 'エージェントの中で、言葉と道具が行き来する',
  context: 'モデルに毎回わたす文字は、どんどん増える',
  review: '返ってきた変更を、差分とテストで確かめて決める',
};

const summaryLine = (out: string) => out.split('\n').find((line) => /^(成功|失敗)!/.test(line))?.replace(/\s+/g, ' ').trim() ?? '';

// ---- loop --------------------------------------------------------------------------------------------

type Actor = 'あなた' | 'モデル' | '道具';
interface Turn { actor: Actor; text: string }
interface LoopData { turns: Turn[]; files: Record<string, string>; run: Step }

function readLoop(props: Record<string, unknown>, runs: Step[]): LoopData {
  const turns = text(props.transcript, 'loop').split('\n')
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => {
      const [actor, body] = line.split('|');
      return { actor: actor as Actor, text: body ?? '' };
    });
  const files = (props.files ?? {}) as Record<string, string>;
  const run = runs.find((step) => tally(step.out));
  if (turns.length < 4 || turns.some(({ actor }) => !['あなた', 'モデル', '道具'].includes(actor)) || !run) {
    throw new Error('loop の図には、「誰|何をしたか」の行と、テストを動かした記録が必要です');
  }
  return { turns, files, run };
}

function toolResult(turn: Turn, data: LoopData) {
  const read = turn.text.match(/^ファイルを読む: (.+)$/)?.[1];
  if (read) {
    const source = data.files[read];
    return source ? `${read} の ${source.replace(/\n$/, '').split('\n').length} 行が、会話に足される` : '';
  }
  if (/^ファイルを書く/.test(turn.text)) return '書き換えたことが、会話に足される';
  if (/^コマンドを動かす/.test(turn.text)) return summaryLine(data.run.out);
  return '';
}

function loopNotes(data: LoopData) {
  return data.turns.map((turn) => {
    if (turn.actor === 'あなた') return `あなたが頼みを送ります。エージェントは、頼みの文と、AGENTS.md のような説明のファイルを合わせて、モデル(文の続きを書く AI)に渡します。`;
    if (turn.actor === 'モデル') return `モデルが「${turn.text}」。モデル自身はファイルを読めず、コマンドも動かせません。できるのは、次に何をするかを文で書くことです。`;
    const result = toolResult(turn, data);
    const ask = /書く|コマンド/.test(turn.text) ? '多くの道具は、ここで「動かしてよいか」をあなたに確かめます(既定の設定のとき)。' : '';
    return `エージェントの道具が「${turn.text}」を行います。${ask}結果(${result || '道具の出力'})は会話の最後に足され、モデルはそれを読んでもう一度考えます。`;
  });
}

function renderLoop(stage: HTMLElement, index: number, data: LoopData) {
  const view = root(stage);
  const turn = data.turns[index]!;
  const ring = el('div', 'msv-row');
  (['あなた', 'モデル', '道具'] as Actor[]).forEach((actor) => {
    const card = box(actor, {
      sub: actor === 'あなた' ? '頼む・確かめる' : actor === 'モデル' ? '次に何をするかを文で書く' : 'ファイルを読む・書く・コマンド',
      active: turn.actor === actor,
    });
    if (turn.actor === actor) card.append(lines(turn.text));
    ring.append(card);
  });
  view.append(ring);
  const history = box('会話の記録(モデルに毎回まとめて渡す)', { sub: `${index + 1} 回目のやり取りまで(言葉は例)` });
  const list = el('ol', 'msv-turns');
  data.turns.slice(0, index + 1).forEach((item, position) => {
    const entry = el('li');
    if (position === index) entry.dataset.new = '';
    entry.append(el('strong', '', item.actor), document.createTextNode(` ${item.text}`));
    const result = item.actor === '道具' ? toolResult(item, data) : '';
    if (result) entry.append(el('span', 'msv-sub', ` → ${result}`));
    list.append(entry);
  });
  history.append(list);
  view.append(history);
  if (turn.actor === '道具' && /コマンド/.test(turn.text)) view.append(badge('この結果の行は、記録した本物の出力', 'value'));
}

// ---- context -----------------------------------------------------------------------------------------

interface Piece { name: string; size: number; kind: 'start' | 'file' | 'output' }
interface ContextData { pieces: Piece[]; groups: number[] }

function readContext(props: Record<string, unknown>, runs: Step[]): ContextData {
  const files = (props.files ?? {}) as Record<string, string>;
  const pieces: Piece[] = [];
  for (const [name, body] of Object.entries(files)) {
    const kind = name === 'AGENTS.md' || name === '頼み' ? 'start' : 'file';
    pieces.push({ name, size: [...body].length, kind });
  }
  runs.forEach((run) => pieces.push({ name: `$ ${run.cmd} の出力`, size: [...run.out].length, kind: 'output' }));
  if (!pieces.some(({ kind }) => kind === 'start') || !pieces.some(({ kind }) => kind === 'output')) {
    throw new Error('context の図には、最初に渡すファイルと、コマンドの出力の記録が必要です');
  }
  const starts = pieces.filter(({ kind }) => kind === 'start').length;
  const files2 = pieces.filter(({ kind }) => kind === 'file').length;
  return { pieces, groups: [starts, starts + files2, pieces.length] };
}

function contextNotes(data: ContextData) {
  const sum = (count: number) => data.pieces.slice(0, count).reduce((total, piece) => total + piece.size, 0);
  const [starts, files, all] = data.groups;
  const output = data.pieces.filter(({ kind }) => kind === 'output');
  return [
    `会話の最初に、AGENTS.md と頼みの文が入ります。ここまでで ${sum(starts!)} 文字です。エージェントは、この全部を毎回モデルに渡します。`,
    `エージェントがファイルを読むと、中身がそのまま会話に足されます。2 つの .cs を読んで ${sum(files!)} 文字になりました。`,
    `テストの出力も足されます。落ちたテストの出力は ${output.map(({ size }) => size).join('・')} 文字で、合わせて ${sum(all!)} 文字です。モデルが一度に読める量(コンテキストの窓)には上限があり、多すぎると、前の話を見落としやすくなります。`,
    '関係ない話は新しい会話で始め、長い出力は要る所だけを渡します。長くなった会話を、エージェントが自分で短くまとめ直すこともあります(まとめた分、細かい所は消えます)。',
  ];
}

function renderContext(stage: HTMLElement, index: number, data: ContextData) {
  const view = root(stage);
  const count = index >= 3 ? 0 : data.groups[index]!;
  const shown = data.pieces.slice(0, count);
  const most = data.pieces.reduce((total, piece) => total + piece.size, 0);
  const total = shown.reduce((sum, piece) => sum + piece.size, 0);
  const card = box(index >= 3 ? '新しい会話' : `会話の中身(${total} 文字)`, { active: true, tone: index === 2 ? 'warning' : undefined });
  const bars = el('div', 'msv-bars');
  if (index >= 3) {
    card.append(lines('AGENTS.md と、次の頼みだけから始める'));
    const keep = data.pieces.filter(({ kind }) => kind === 'start');
    keep.forEach((piece) => bars.append(sizeBar(piece, most, true)));
  } else {
    shown.forEach((piece, position) => bars.append(sizeBar(piece, most, position >= (data.groups[index - 1] ?? 0))));
  }
  card.append(bars);
  view.append(card);
  view.append(badge('文字の数は、例のファイルと記録した出力から数えたもの', 'neutral'));
}

function sizeBar(piece: Piece, most: number, active: boolean) {
  const bar = el('div', 'msv-bar');
  if (active) bar.dataset.active = '';
  bar.append(el('span', '', `${piece.name}: ${piece.size} 文字`));
  const track = el('div', 'msv-bar-track');
  const fill = el('div', 'msv-bar-fill');
  fill.style.inlineSize = `${Math.max(1, (piece.size / Math.max(most, 1)) * 100)}%`;
  track.append(fill);
  bar.append(track);
  return bar;
}

// ---- review ------------------------------------------------------------------------------------------

interface ReviewLane { apply: Step; test?: Step; stat: Step; diff?: Step; retest?: Step; end: Step; changed: string[]; testFiles: string[] }
interface ReviewData { a: ReviewLane; b: ReviewLane }

function readLane(runs: Step[]): ReviewLane {
  const apply = runs.find((run) => /^git apply/.test(run.cmd));
  const stat = runs.find((run) => run.cmd === 'git diff --stat');
  const tests = runs.filter((run) => tally(run.out));
  const end = runs.find((run) => /^git (?:restore \.$|commit)/.test(run.cmd));
  if (!apply || !stat || !tests.length || !end) throw new Error('review の図には、git apply・git diff --stat・テスト・戻すか記録するかの記録が必要です');
  const changed = [...stat.out.matchAll(/^ (\S+)\s+\|/gm)].map((match) => match[1]!);
  return {
    apply, stat, end, changed,
    test: tests[0], retest: tests[1],
    diff: runs.find((run) => /^git diff (?!--stat)\S/.test(run.cmd)),
    testFiles: changed.filter((file) => /Tests?\//.test(file)),
  };
}

function readReview(runs: Step[]): ReviewData {
  const second = runs.findIndex((run, position) => position > 0 && /^git apply/.test(run.cmd));
  if (second < 0) throw new Error('review の図には、2 つの変更(git apply)の記録が必要です');
  return { a: readLane(runs.slice(0, second)), b: readLane(runs.slice(second)) };
}

function changedLines(diff: Step | undefined) {
  return (diff?.out ?? '').split('\n').filter((line) => /^[+-](?![+-])/.test(line)).join('\n');
}

function reviewNotes(data: ReviewData) {
  const { a, b } = data;
  const aTest = a.test && tally(a.test.out);
  const aRetest = a.retest && tally(a.retest.out);
  const bTest = b.test && tally(b.test.out);
  return [
    `変更 A を当てて dotnet test を動かすと、${aTest?.total} 個すべてが通りました。エージェントの返事も「全部通った」です。でも、まだ採用しません。`,
    `git diff --stat で、変わったファイルの一覧を見ます。A は ${a.changed.join(' と ')} を変えていました。頼んだのは Price.cs だけで、テストのファイル(${a.testFiles.join('・')})も変わっています。`,
    `テストの差分を見ると、期待する値が書き換えられていました。テストを答えに合わせて直すと、テストは何も確かめなくなります。`,
    `git restore でテストのファイルだけを元に戻して動かすと、${aRetest?.failed} 個が落ちました。A の WithShipping は間違っています。git restore . で全部を戻し、A は採用しません。`,
    `変更 B は、git diff --stat で ${b.changed.join(' と ')} だけを変えていました。差分を読み、check.sh を動かすと、${bTest?.total} 個すべてが通りました。B を commit して採用します。`,
  ];
}

function renderReview(stage: HTMLElement, index: number, data: ReviewData) {
  const view = root(stage);
  const lane = index <= 3 ? data.a : data.b;
  const name = index <= 3 ? '変更 A' : '変更 B';
  const steps = ['テスト', '変わったファイル', '差分', '決める'];
  const position = index <= 3 ? index : 3;
  const flow = el('div', 'msv-row');
  steps.forEach((label, at) => {
    const card = box(label, { active: at === position, tone: at < position ? 'value' : undefined });
    flow.append(card);
  });
  view.append(el('div', 'msv-head', `${name}(エージェントが返した変更の例を git apply で当てたもの)`), flow);
  const shown = index === 0 ? lane.test! : index === 1 ? lane.stat : index === 2 ? lane.diff! : index === 3 ? lane.retest! : lane.test!;
  view.append(command(shown));
  const result = box('記録した出力', { active: true, tone: index === 1 || index === 2 || index === 3 ? 'warning' : 'value' });
  if (index === 0 || index === 3 || index === 4) {
    result.append(lines(summaryLine(shown.out)));
  }
  if (index === 1 || index === 4) {
    const chips = el('div', 'msv-chips');
    lane.changed.forEach((file) => chips.append(badge(file, lane.testFiles.includes(file) ? 'warning' : 'value')));
    result.append(chips);
  }
  if (index === 2) result.append(lines(changedLines(lane.diff)));
  view.append(result);
  if (index === 3 || index === 4) {
    view.append(arrow('↓'), command(lane.end), badge(index === 3 ? '戻した(採用しない)' : '記録した(採用する)', index === 3 ? 'warning' : 'value'));
  }
}

// ---- module ------------------------------------------------------------------------------------------

export default {
  title: 'AI エージェントの図',
  summary: 'エージェントの中で言葉と道具が行き来する様子、会話に足されていく文字の量、返ってきた変更を差分とテストで確かめて採用するか戻すかを、例のファイルと記録した本物の出力で段階ごとに確かめます。',
  mount(host, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'loop';
    const runs = need(props.steps as Step[] | undefined, 1, kind);
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    switch (kind) {
      case 'loop': {
        const data = readLoop(props, runs);
        notes = () => loopNotes(data);
        render = (stage, step) => renderLoop(stage, step, data);
        break;
      }
      case 'context': {
        const data = readContext(props, runs);
        notes = () => contextNotes(data);
        render = (stage, step) => renderContext(stage, step, data);
        break;
      }
      case 'review': {
        const data = readReview(runs);
        notes = () => reviewNotes(data);
        render = (stage, step) => renderReview(stage, step, data);
        break;
      }
    }
    const description = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    return mountPlayer(host, ctx, { title: titles[kind], summary: description, steps: notes, render: (stage, step) => render(stage, step) });
  },
} satisfies VizModule;
