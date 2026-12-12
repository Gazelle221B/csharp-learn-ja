// Missing Semester 第7回(バージョン管理と Git)の図です。
// ファイルの置き場所・コミットの番号・ブランチの名前は、sessions.json に記録した本物の git の出力から読みます。
// 記録では名前と時刻を固定しているので、番号(ハッシュ)も毎回同じになります。
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { type Step, arrow, badge, box, command, el, lines, need, root } from './tools-lib';
import './practice-viz.css';

const kinds = ['stages', 'objects', 'graph'] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  stages: 'ファイルが作業フォルダ・ステージ・記録の間を動く',
  objects: '名前からコミット・木・中身へたどる',
  graph: 'コミットの木と、ブランチの名前が指す先',
};

// ---- stages ------------------------------------------------------------------------------------------
// git status と git commit の出力から、ファイルがどこにあるかを読む。

type Place = 'work' | 'stage' | 'none';
interface StageState { step: Step; place: Place; label: 'new' | 'changed' | 'ready'; commits: string[]; file: string }

function readStages(runs: Step[]): StageState[] {
  const commits: string[] = [];
  let file = '';
  return runs.map((run) => {
    const commit = run.out.match(/^\[(\S+)(?: \(root-commit\))? ([0-9a-f]{7})\] (.+)$/m);
    if (commit) {
      commits.push(`${commit[2]} ${commit[3]}`);
      return { step: run, place: 'none', label: 'ready', commits: [...commits], file };
    }
    const named = run.out.match(/^\t(?:(?:new file|modified):\s+)?(\S+)$/m);
    if (named) file = named[1]!;
    if (/^Changes to be committed:/m.test(run.out)) {
      return { step: run, place: 'stage', label: 'ready', commits: [...commits], file };
    }
    if (/^Changes not staged for commit:/m.test(run.out)) {
      return { step: run, place: 'work', label: 'changed', commits: [...commits], file };
    }
    return { step: run, place: 'work', label: 'new', commits: [...commits], file };
  });
}

function stageNotes(states: StageState[]) {
  return states.map((state, index) => {
    const before = states[index - 1];
    if (state.place === 'none') {
      const latest = state.commits.at(-1)!;
      return `git commit で、ステージにあった物を 1 回分の記録(コミット)にしました。番号は ${latest.split(' ')[0]} です。ステージは空に戻り、記録は ${state.commits.length} 個になりました。`;
    }
    if (state.place === 'stage') {
      return `git add で、${state.file} をステージ(次の記録に入れる物を置く台)に載せました。git status の「Changes to be committed」が、この台の上です。`;
    }
    if (state.label === 'changed') {
      return `${state.file} を書き換えました。記録との違いは、まだ作業フォルダにあるだけです。git status は「Changes not staged for commit」(台に載っていない変更)と出します。`;
    }
    return `${before ? '' : 'git init で記録の置き場所を作りました。'}${state.file} は作業フォルダにありますが、git はまだ記録していません。git status は「Untracked files」(追いかけていないファイル)と出します。`;
  });
}

function renderStages(stage: HTMLElement, index: number, states: StageState[]) {
  const state = states[index]!;
  const view = root(stage);
  view.append(command(state.step));
  const row = el('div', 'msv-row');
  const places: [Place, string, string][] = [
    ['work', '作業フォルダ', 'いま書き換えているファイル'],
    ['stage', 'ステージ', '次の記録に入れる物'],
    ['none', '記録(コミット)', '.git の中に残った版'],
  ];
  for (const [place, head, sub] of places) {
    const card = box(head, { sub, active: state.place === place });
    const chips = el('div', 'msv-chips');
    if (place === 'none') {
      if (state.commits.length === 0) chips.append(el('span', 'msv-sub', 'まだありません'));
      for (const commit of state.commits) chips.append(el('code', 'msv-chip-file', commit));
    } else if (state.place === place) {
      const chip = el('span', 'msv-chip-file', state.file);
      chip.dataset.state = state.label;
      chips.append(chip);
    } else {
      chips.append(el('span', 'msv-sub', '—'));
    }
    card.append(chips);
    row.append(card);
  }
  view.append(row);
  const shown = state.step.out.split('\n').filter((line) => line.trim() && !line.includes('(use "')).join('\n');
  const screen = box('画面に出た文字', { tone: 'muted' });
  screen.append(lines(shown));
  view.append(screen);
}

// ---- objects -----------------------------------------------------------------------------------------
// git cat-file -p で、コミット → 木(tree)→ 中身(blob)とたどる。

interface Objects {
  log: string[]; head: string; branch: string; commit: string;
  tree: string; parent: string; author: string; message: string;
  blob: string; file: string; content: string; runs: Step[];
}

function readObjects(runs: Step[]): Objects {
  const find = (pattern: RegExp) => runs.find((run) => pattern.test(run.cmd));
  const log = find(/^git log/)?.out.trim().split('\n') ?? [];
  const commitOut = find(/^git cat-file -p HEAD$/)?.out ?? '';
  const treeOut = find(/\^\{tree\}/)?.out ?? '';
  const blob = treeOut.match(/^\d+ blob ([0-9a-f]{40})\t(.+)$/m);
  return {
    log,
    head: (find(/\.git\/HEAD$/)?.out ?? '').trim(),
    branch: (find(/refs\/heads/)?.out ?? '').trim(),
    commit: (find(/refs\/heads/)?.out ?? '').trim(),
    tree: commitOut.match(/^tree ([0-9a-f]{40})$/m)?.[1] ?? '',
    parent: commitOut.match(/^parent ([0-9a-f]{40})$/m)?.[1] ?? '',
    author: commitOut.match(/^author (.+?) \d+ [+-]\d{4}$/m)?.[1] ?? '',
    message: commitOut.trim().split('\n').at(-1) ?? '',
    blob: blob?.[1] ?? '', file: blob?.[2] ?? '',
    content: find(/HEAD:/)?.out ?? '',
    runs,
  };
}

const short = (hash: string) => hash.slice(0, 7);

function objectNotes(data: Objects) {
  return [
    `.git/HEAD には「${data.head}」と書いてあります。HEAD は「いま、どの名前の上にいるか」の札です。その main のファイルには、コミットの番号 ${short(data.commit)}… が 1 行だけ書いてあります。名前は、番号を書いた紙きれです。`,
    `番号 ${short(data.commit)} のコミットの中身です。木(tree)の番号 ${short(data.tree)}、1 つ前のコミット(parent)の番号 ${short(data.parent)}、書いた人、説明文「${data.message}」が入っています。`,
    `木(tree)は、フォルダの中身の一覧です。${data.file} という名前と、その中身(blob)の番号 ${short(data.blob)} が並んでいます。`,
    `blob が、ファイルの中身そのものです。名前はここには無く、木の側が持っています。同じ中身なら、誰がいつ記録しても同じ番号になります。`,
    `parent をたどると、前のコミットに戻れます。git log --oneline は、この鎖を新しい順に並べたものです(${data.log.length} 個)。`,
  ];
}

function renderObjects(stage: HTMLElement, index: number, data: Objects) {
  const view = root(stage);
  const chain = el('div', 'msv-row');
  const names = box('名前', { active: index === 0 });
  const tags = el('div', 'msv-chips');
  const head = el('span', 'msv-ref', 'HEAD');
  head.dataset.head = '';
  tags.append(head, el('span', 'msv-sub', '→'), el('span', 'msv-ref', 'main'));
  names.append(tags, lines(`${short(data.commit)}…`));
  const commit = box(`コミット ${short(data.commit)}`, { active: index === 1 || index === 4 });
  commit.append(lines(`tree   ${short(data.tree)}…\nparent ${short(data.parent)}…\n${data.author}\n${data.message}`));
  const tree = box(`木(tree)${short(data.tree)}`, { active: index === 2 });
  tree.append(lines(`blob ${short(data.blob)}…  ${data.file}`));
  const blob = box(`中身(blob)${short(data.blob)}`, { active: index === 3, tone: 'value' });
  blob.append(lines(data.content));
  chain.append(names, commit, tree, blob);
  view.append(chain);
  const shownRun = [
    data.runs.find((run) => /refs\/heads/.test(run.cmd)),
    data.runs.find((run) => /^git cat-file -p HEAD$/.test(run.cmd)),
    data.runs.find((run) => /\^\{tree\}/.test(run.cmd)),
    data.runs.find((run) => /HEAD:/.test(run.cmd)),
    data.runs.find((run) => /^git log/.test(run.cmd)),
  ][index];
  if (shownRun) {
    view.append(command(shownRun));
    if (index === 4) {
      const list = el('ol', 'msv-graph');
      data.log.forEach((line, position) => {
        const item = el('li');
        if (position === 0) item.dataset.new = '';
        item.append(el('span', 'msv-lane', position === 0 ? '* 今' : '* 前'), el('span', 'msv-commit', line));
        list.append(item);
      });
      view.append(list);
    } else {
      view.append(lines(shownRun.out));
    }
  }
}

// ---- graph -------------------------------------------------------------------------------------------
// git log --oneline --graph --all --decorate の行を、木の線・番号・名前の札・説明文に分ける。

interface GraphLine { lane: string; hash?: string; refs: string[]; message?: string }

function readGraph(out: string): GraphLine[] {
  return out.replace(/\n$/, '').split('\n').map((line) => {
    const match = line.match(/^([*|\\/ ]*?)([0-9a-f]{7})(?: \(([^)]+)\))? (.*)$/);
    if (!match) return { lane: line, refs: [] };
    return { lane: match[1]!.trimEnd(), hash: match[2], refs: match[3] ? match[3].split(', ') : [], message: match[4] };
  });
}

function pointers(graph: GraphLine[]) {
  const found = new Map<string, string>();
  for (const line of graph) {
    for (const ref of line.refs) {
      const name = ref.replace(/^HEAD -> /, '');
      found.set(name, line.hash!);
      if (ref.startsWith('HEAD -> ')) found.set('HEAD', name);
    }
  }
  return found;
}

interface GraphData { before: GraphLine[]; merge: Step; after: GraphLine[]; branch: string; fastForward: boolean; runs: Step[] }

function graphNotes(data: GraphData) {
  const before = pointers(data.before);
  const after = pointers(data.after);
  const commitsBefore = data.before.filter((line) => line.hash).length;
  const commitsAfter = data.after.filter((line) => line.hash).length;
  const mergeLine = data.after.find((line) => line.refs.some((ref) => ref.startsWith('HEAD')));
  if (data.fastForward) {
    return [
      `merge する前です。コミットは ${commitsBefore} 個で、${data.branch} は ${before.get(data.branch)}、main は ${before.get('main')} を指しています。main から見ると、${data.branch} は 1 本道の先にあります。`,
      `git merge ${data.branch} は「Fast-forward」(早送り)と出しました。新しいコミットは作らず、main の札を先へ動かすだけで済むからです。`,
      `merge した後です。コミットは ${commitsAfter} 個のままで、main も ${after.get('main')} を指しています。名前の札が動いただけで、木の形は変わりません。`,
    ];
  }
  return [
    `merge する前です。コミットは ${commitsBefore} 個です。main は ${before.get('main')}、${data.branch} は ${before.get(data.branch)} を指していて、木が 2 本に分かれています。`,
    `git merge ${data.branch} は、2 本の先を両方とも親に持つ、新しいコミットを作りました。画面の「Merge made by the 'ort' strategy.」が、その知らせです。`,
    `merge した後です。コミットは ${commitsAfter} 個に増え、いちばん上の ${mergeLine?.hash ?? ''} が「${mergeLine?.message ?? ''}」です。main の札はそこへ動き、${data.branch} の札は元の所に残っています。`,
  ];
}

function renderGraphList(graph: GraphLine[], fresh: Set<string>) {
  const list = el('ol', 'msv-graph');
  for (const line of graph) {
    const item = el('li');
    if (line.hash && fresh.has(line.hash)) item.dataset.new = '';
    const body = el('span', 'msv-commit');
    if (line.hash) {
      body.append(el('code', '', line.hash));
      for (const ref of line.refs) {
        const tag = el('span', 'msv-ref', ref);
        if (ref.startsWith('HEAD')) tag.dataset.head = '';
        body.append(tag);
      }
      body.append(el('span', '', line.message ?? ''));
    }
    item.append(el('span', 'msv-lane', line.lane), body);
    list.append(item);
  }
  return list;
}

function renderGraph(stage: HTMLElement, index: number, data: GraphData) {
  const view = root(stage);
  const graph = index === 0 ? data.before : index === 1 ? data.before : data.after;
  const known = new Set(data.before.flatMap((line) => (line.hash ? [line.hash] : [])));
  const fresh = new Set(index === 2 ? data.after.flatMap((line) => (line.hash && !known.has(line.hash) ? [line.hash] : [])) : []);
  const logRun = index === 2 ? data.runs[2]! : data.runs[0]!;
  view.append(command(index === 1 ? data.merge : logRun));
  if (index === 1) view.append(lines(data.merge.out));
  else view.append(renderGraphList(graph, fresh));
  const refs = pointers(graph);
  const card = box('名前の札が指すコミット', { tone: 'value', active: index !== 1 });
  const chips = el('div', 'msv-chips');
  for (const [name, target] of refs) {
    if (name === 'HEAD') continue;
    chips.append(el('span', 'msv-ref', name), el('span', 'msv-sub', `→ ${target}`));
  }
  card.append(chips);
  view.append(arrow(index === 1 ? '↓ merge' : '↓'), card);
  if (index === 2) view.append(badge(data.fastForward ? '札が動いただけ(コミットは増えない)' : '親が 2 つのコミットができた', 'value'));
}

// ---- module ------------------------------------------------------------------------------------------

export default {
  title: 'バージョン管理と Git の図',
  summary: 'ファイルが作業フォルダ・ステージ・記録の間を動く様子、名前からコミット・木・中身へたどる様子、merge の前後でブランチの名前が指す先を、記録した本物の git の出力で段階ごとに確かめます。',
  mount(host, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'stages';
    const runs = need(props.steps as Step[] | undefined, 3, kind);
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    switch (kind) {
      case 'stages': {
        const states = readStages(runs);
        notes = () => stageNotes(states);
        render = (stage, step) => renderStages(stage, step, states);
        break;
      }
      case 'objects': {
        const data = readObjects(runs);
        if (!data.tree || !data.blob || !data.commit) throw new Error('objects の図には git cat-file の出力が必要です');
        notes = () => objectNotes(data);
        render = (stage, step) => renderObjects(stage, step, data);
        break;
      }
      case 'graph': {
        const [before, merge, after] = runs;
        const branch = merge!.cmd.match(/^git merge (\S+)/)?.[1];
        if (!branch) throw new Error('graph の図の 2 つ目の記録は git merge にしてください');
        const data: GraphData = {
          before: readGraph(before!.out), merge: merge!, after: readGraph(after!.out), branch,
          fastForward: /Fast-forward/.test(merge!.out), runs,
        };
        notes = () => graphNotes(data);
        render = (stage, step) => renderGraph(stage, step, data);
        break;
      }
    }
    const description = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    return mountPlayer(host, ctx, { title: titles[kind], summary: description, steps: notes, render: (stage, step) => render(stage, step) });
  },
} satisfies VizModule;
