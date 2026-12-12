// Missing Semester(シェルとコマンドライン)の図です。
// 図に出す出力は、すべて src/data/missing-semester/sessions.json に記録した本物の実行結果で、
// ページから props で受け取ります(tools/verify-missing-semester.mjs が実行し直して照合します)。
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import './shell-viz.css';

interface Step { dir: string; cmd: string; out: string; status: number }

const kinds = [
  'layers', 'tree', 'redirect', 'pipe', 'env', 'path-search', 'signals', 'regex', 'sort-uniq', 'awk-fields',
] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  layers: '打った文字が、プログラムに届いて戻るまで',
  tree: 'フォルダの木と「今いる場所」',
  redirect: '出力の行き先を変える',
  pipe: 'パイプで文字が次のコマンドへ流れる',
  env: 'シェルの変数と、子のプログラムに渡る環境変数',
  'path-search': 'コマンドの名前から、プログラムを PATH の順に探す',
  signals: 'プロセスに合図を送ると、状態が変わる',
  regex: '正規表現が当たる所',
  'sort-uniq': 'sort | uniq -c | sort -nr の段ごとの中身',
  'awk-fields': 'awk は 1 行を空白で区切って $1, $2 … と呼ぶ',
};

// ---- helpers -----------------------------------------------------------------------------------------

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text?: string) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function box(head: string, options: { sub?: string; active?: boolean; tone?: string } = {}) {
  const node = el('div', 'msv-box');
  if (options.active) node.dataset.active = '';
  if (options.tone) node.dataset.tone = options.tone;
  node.append(el('div', 'msv-head', head));
  if (options.sub) node.append(el('div', 'msv-sub', options.sub));
  return node;
}

function lines(text: string) {
  return el('pre', 'msv-lines', text.replace(/\n$/, ''));
}

function badge(text: string, tone: 'accent' | 'value' | 'warning' | 'neutral' = 'accent') {
  const node = el('span', 'msv-badge', text);
  node.dataset.tone = tone;
  return node;
}

function command(step: Pick<Step, 'dir' | 'cmd'>) {
  const node = el('div', 'msv-command');
  node.append(el('span', 'msv-prompt', `${step.dir} $ `), document.createTextNode(step.cmd));
  return node;
}

function arrow(text = '↓') {
  return el('div', 'msv-arrow', text);
}

function root(stage: HTMLElement) {
  const node = el('div', 'msv');
  stage.append(node);
  return node;
}

function need(steps: Step[] | undefined, count: number, kind: string): Step[] {
  if (!Array.isArray(steps) || steps.length < count) throw new Error(`${kind} の図には ${count} 個以上の記録が必要です`);
  return steps;
}

const firstLine = (text: string) => text.split('\n')[0] ?? '';
const countLines = (text: string) => text.split('\n').filter((line) => line !== '').length;

// ---- layers ------------------------------------------------------------------------------------------
// あなた → ターミナル → シェル → プログラム → 画面、の順に文字が渡る様子。

function layersNotes(s: Step[]) {
  const [echo, dotnet] = s;
  return [
    `あなたがキーボードで「${echo!.cmd}」と打ちます。打った文字を受け取って窓に映すのが、ターミナル(画面の窓)です。`,
    'Enter を押すと、ターミナルは打った 1 行をシェル(bash)に渡します。シェルは空白で区切り、最初の言葉を「動かすプログラムの名前」、残りを「そのプログラムに渡す言葉」として読みます。',
    `シェルが echo を動かすと、echo は渡された言葉をそのまま出します。出た文字はターミナルに戻り、「${firstLine(echo!.out)}」と表示されます。`,
    `「${dotnet!.cmd}」でも流れは同じです。シェルは dotnet というプログラムを動かし、dotnet が C# のファイルを動かします。C# の Console.WriteLine が出した「${firstLine(dotnet!.out)}」も、同じ道をたどって画面に出ます。`,
  ];
}

function renderLayers(stage: HTMLElement, step: number, s: Step[]) {
  const view = root(stage);
  const current = step >= 3 ? s[1]! : s[0]!;
  const words = current.cmd.replace(/"/g, '').split(/\s+/);
  const row = el('div', 'msv-row');
  const you = box('あなた', { sub: 'キーボードで打つ', active: step === 0 });
  you.append(command(current));
  const terminal = box('ターミナル', { sub: '文字を映す窓', active: step === 0 || step === 2 || step === 3 });
  const shell = box('シェル(bash)', { sub: '1 行を読んで、プログラムを動かす', active: step === 1 || step === 3 });
  if (step >= 1) {
    const parts = el('div', 'msv-route');
    words.forEach((word, index) => {
      const chip = el('span', 'msv-chip', word);
      parts.append(chip);
      if (index === 0) parts.append(el('span', 'msv-sub', '← 名前'));
    });
    shell.append(parts);
  }
  const program = box(step >= 3 ? 'dotnet → C# のプログラム' : 'echo', {
    sub: step >= 3 ? 'C# のファイルを動かす' : '渡された言葉を出す', active: step >= 2,
  });
  if (step >= 2) program.append(lines(current.out));
  row.append(you, terminal, shell, program);
  view.append(row);
  if (step >= 2) {
    const screen = box('画面に出た文字', { tone: 'value' });
    screen.append(lines(current.out));
    view.append(arrow('↓ ターミナルに戻る'), screen);
  }
}

// ---- tree --------------------------------------------------------------------------------------------
// フォルダの木の上で、cd と ls がどこを指すか。

interface TreeNode { name: string; path: string; depth: number; folder: boolean; label?: string }

const treeNodes: TreeNode[] = [
  { name: '/', path: '/', depth: 0, folder: true, label: 'いちばん上(ルート)' },
  { name: 'home', path: '/home', depth: 1, folder: true },
  { name: 'learner', path: '/home/learner', depth: 2, folder: true, label: '~ ホームフォルダ' },
  { name: 'bin', path: '/home/learner/bin', depth: 3, folder: true },
  { name: 'crypto', path: '/home/learner/crypto', depth: 3, folder: true },
  { name: 'debug', path: '/home/learner/debug', depth: 3, folder: true },
  { name: 'devenv', path: '/home/learner/devenv', depth: 3, folder: true },
  { name: 'git', path: '/home/learner/git', depth: 3, folder: true },
  { name: 'notes', path: '/home/learner/notes', depth: 3, folder: true },
  { name: 'shopping.txt', path: '/home/learner/notes/shopping.txt', depth: 4, folder: false },
  { name: 'todo.txt', path: '/home/learner/notes/todo.txt', depth: 4, folder: false },
  { name: 'programs', path: '/home/learner/programs', depth: 3, folder: true },
  { name: 'scripts', path: '/home/learner/scripts', depth: 3, folder: true },
  { name: 'shipping', path: '/home/learner/shipping', depth: 3, folder: true },
  { name: 'vim', path: '/home/learner/vim', depth: 3, folder: true },
  { name: 'wrangling', path: '/home/learner/wrangling', depth: 3, folder: true },
];

const homePath = '/home/learner';
const absolute = (dir: string) => dir === '~' ? homePath : dir.startsWith('~/') ? homePath + dir.slice(1) : dir;

/** cd や ls に渡した道順を、1 段ずつの移動に分けます。 */
function walk(from: string, target: string) {
  const hops: { word: string; at: string }[] = [];
  let at = target.startsWith('/') ? '/' : target.startsWith('~') ? homePath : from;
  if (target.startsWith('/')) hops.push({ word: '/', at });
  if (target.startsWith('~')) hops.push({ word: '~', at });
  const rest = target.replace(/^~\/?/, '').split('/').filter(Boolean);
  for (const word of rest) {
    if (word === '..') at = at === '/' ? '/' : at.slice(0, at.lastIndexOf('/')) || '/';
    else if (word !== '.') at = at === '/' ? `/${word}` : `${at}/${word}`;
    hops.push({ word, at });
  }
  return hops;
}

function treeNotes(s: Step[]) {
  const notes = [`はじめは ${absolute(s[0]!.dir)}(~ と書く、自分のホームフォルダ)にいます。木の枠で囲んだ所が「今いる場所」です。`];
  s.forEach((step, index) => {
    const next = s[index + 1];
    const target = step.cmd.split(/\s+/)[1] ?? '';
    if (step.cmd.startsWith('cd')) {
      const from = absolute(step.dir);
      const hops = walk(from, target).map(({ word }) => word === '..' ? '..(1 つ上)' : word).join(' → ');
      const route = target === '~' ? '~ はホームフォルダのことなので、どこにいてもホームフォルダへ戻ります。'
        : `${target.startsWith('/') ? '/ で始まるので、いちばん上から' : target.startsWith('~') ? '~ はホームフォルダのことなので、そこから' : '今いる場所から'} ${hops} とたどります。`;
      notes.push(`「${step.cmd}」: ${route}${next?.cmd === 'pwd' ? `続けて pwd と打つと「${next.out.trim()}」と答えました。` : ''}`);
    } else if (step.cmd.startsWith('ls')) {
      notes.push(`「${step.cmd}」: 今いる場所は動かさずに、${target} の中身だけを見ます。出力は「${step.out.trim()}」でした。`);
    }
  });
  return notes;
}

function renderTree(stage: HTMLElement, step: number, s: Step[]) {
  const view = root(stage);
  const moves = s.filter((item) => item.cmd.startsWith('cd') || item.cmd.startsWith('ls'));
  const move = step > 0 ? moves[step - 1] : undefined;
  const index = move ? s.indexOf(move) : -1;
  const before = absolute(move ? move.dir : s[0]!.dir);
  const target = move?.cmd.split(/\s+/)[1] ?? '';
  const hops = move ? walk(before, target) : [];
  const after = move?.cmd.startsWith('cd') ? absolute(s[index + 1]?.dir ?? before) : before;
  if (move) view.append(command(move));
  const list = el('ul', 'msv-tree');
  for (const node of treeNodes) {
    const item = el('li');
    item.style.setProperty('--depth', String(node.depth));
    item.append(el('span', 'msv-node', node.folder && node.name !== '/' ? `${node.name}/` : node.name));
    if (node.label) item.append(el('span', 'msv-sub', node.label));
    if (hops.some(({ at }) => at === node.path)) item.dataset.route = '';
    if (move?.cmd.startsWith('ls') && hops.at(-1)?.at === node.path) {
      item.dataset.listed = '';
      item.append(badge('ls で見る所', 'neutral'));
    }
    if (node.path === after) {
      item.dataset.here = '';
      item.append(badge('今ここ'));
    }
    list.append(item);
  }
  view.append(list);
  if (hops.length) {
    const route = el('div', 'msv-route');
    route.append(el('span', 'msv-sub', 'たどる順:'));
    hops.forEach(({ word }, position) => {
      if (position) route.append(el('span', 'msv-sub', '→'));
      route.append(el('span', 'msv-chip', word));
    });
    view.append(route);
  }
}

// ---- redirect ----------------------------------------------------------------------------------------
// > と >> と < で、出力の行き先と入力の出どころを変える(mode: file)。
// 普通の出力(1 番)とエラー用の出力(2 番)を別々の行き先へ送る(mode: stderr)。

function redirectFileNotes(s: Step[], input: Step[]) {
  const content = (index: number) => s[index]!.out.trim().split('\n').join('、');
  return [
    `「${s[0]!.cmd}」: > は「画面ではなく、このファイルへ」という意味です。画面には何も出ず、list.txt の中身は「${content(1)}」になりました。`,
    `「${s[2]!.cmd}」: >> は「ファイルの最後に書き足す」です。中身は「${content(3)}」の 2 行になりました。`,
    `「${s[4]!.cmd}」: > はファイルを空にしてから書きます。前の 2 行は消え、中身は「${content(5)}」だけです。`,
    `「${input[1]!.cmd}」: < は反対向きで、ファイルの中身をコマンドの入力にします。wc はファイルの名前を知らないので、数だけ「${input[1]!.out.trim()}」と出します(名前を渡すと「${input[0]!.out.trim()}」)。`,
  ];
}

function renderRedirectFile(stage: HTMLElement, step: number, s: Step[], input: Step[]) {
  const view = root(stage);
  if (step === 3) {
    view.append(command(input[1]!));
    const file = box('notes/todo.txt', { sub: 'ファイルの中身が入力になる', active: true });
    file.append(badge('<  入力', 'value'));
    const program = box('wc -l', { sub: '行の数を数える' });
    const screen = box('画面', { tone: 'value' });
    screen.append(lines(input[1]!.out));
    const row = el('div', 'msv-row');
    row.append(file, program, screen);
    view.append(row);
    return;
  }
  const writes = [0, 2, 4];
  const current = s[writes[step]!]!;
  const shown = s[writes[step]! + 1]!;
  view.append(command(current));
  const row = el('div', 'msv-row');
  const program = box('echo', { sub: '言葉を出す' });
  program.append(lines(current.cmd.split(/\s+/)[1] ?? ''));
  const screen = box('画面', { sub: '何も出ない', tone: 'muted' });
  const file = box('list.txt', { sub: 'cat list.txt で見た中身', active: true });
  file.append(badge(current.cmd.includes('>>') ? '>>  書き足す' : '>  空にしてから書く', current.cmd.includes('>>') ? 'value' : 'warning'));
  file.append(lines(shown.out));
  row.append(program, screen, file);
  view.append(row);
}

function redirectErrNotes(s: Step[]) {
  const shown = (index: number) => s[index]!.out.trim() ? `画面に出たのは「${s[index]!.out.trim().split('\n').join('」と「')}」` : '画面には何も出ません';
  return [
    `「${s[0]!.cmd}」: プログラムには出口が 2 つあります。普通の出力(1 番)とエラー用の出力(2 番)です。何も指定しないと、どちらも画面へ行きます。${shown(0)}です。`,
    `「${s[1]!.cmd}」: > は 1 番の出口だけをファイルへ送ります。${shown(1)}で、out.txt には「${s[2]!.out.trim()}」が入りました。`,
    `「${s[3]!.cmd}」: 2> は 2 番の出口だけをファイルへ送ります。${shown(3)}で、err.txt には「${s[4]!.out.trim()}」が入りました。`,
    `「${s[5]!.cmd}」: 2>&1 は「2 番も、1 番と同じ所へ」です。${shown(5)}。all.txt に 2 行とも入りました。`,
    `「${s[7]!.cmd}」: /dev/null は、書いたものが消える特別な場所です。${shown(7)}。エラー用の出力は捨てられました。`,
  ];
}

function renderRedirectErr(stage: HTMLElement, step: number, s: Step[]) {
  const view = root(stage);
  const commands = [0, 1, 3, 5, 7];
  const current = s[commands[step]!]!;
  view.append(command(current));
  const targets: [string, string][] = [
    ['画面', '画面'], ['out.txt', '画面'], ['画面', 'err.txt'], ['all.txt', 'all.txt'], ['画面', '/dev/null(消える)'],
  ];
  const [one, two] = targets[step]!;
  const row = el('div', 'msv-row');
  const program = box('errors.cs', { sub: 'C# のプログラム' });
  program.append(badge('1 番: 結果: 42', 'value'), badge('2 番: 注意: …', 'warning'));
  const flow = box('行き先', { active: true });
  flow.append(el('div', 'msv-var', `1 番(普通の出力) → ${one}`), el('div', 'msv-var', `2 番(エラー用) → ${two}`));
  const screen = box('画面に出た文字', { tone: 'value' });
  screen.append(lines(current.out || '(何も出ない)'));
  row.append(program, flow, screen);
  view.append(row);
}

// ---- pipe --------------------------------------------------------------------------------------------

function pipeNotes(s: Step[]) {
  return [
    `「${s[0]!.cmd}」だけを動かすと、C# のプログラムが果物の名前を ${countLines(s[0]!.out)} 行、画面に出します。`,
    `「| sort」を足すと、画面に出るはずだった ${countLines(s[0]!.out)} 行が、画面ではなく sort に渡ります。sort は行をアルファベット順に並べ替えて出します。`,
    `さらに「| head -n 3」を足すと、sort が出した行が head に渡り、head は最初の 3 行だけを出します。画面に出るのは最後のコマンドの出力だけです。`,
  ];
}

function renderPipe(stage: HTMLElement, step: number, s: Step[]) {
  const view = root(stage);
  view.append(command(s[step]!));
  const names = ['dotnet run programs/fruits.cs', 'sort', 'head -n 3'];
  const row = el('div', 'msv-row');
  for (let index = 0; index <= step; index++) {
    const stageBox = box(names[index]!, { sub: index === 0 ? '果物の名前を出す' : index === 1 ? '並べ替える' : '最初の 3 行だけ', active: index === step });
    stageBox.append(lines(s[index]!.out));
    stageBox.append(badge(index === step ? '画面へ' : '| で次へ渡す', index === step ? 'value' : 'accent'));
    row.append(stageBox);
  }
  view.append(row);
}

// ---- env ---------------------------------------------------------------------------------------------

interface EnvState { value?: string; exported: boolean; child?: string; once?: string }

function envModel(s: Step[], index: number): EnvState {
  const state: EnvState = { exported: false };
  for (let i = 0; i <= index; i++) {
    const cmd = s[i]!.cmd;
    state.child = undefined;
    state.once = undefined;
    let match;
    if ((match = cmd.match(/^GREETING=(\S+)$/))) state.value = match[1];
    else if (cmd === 'export GREETING') state.exported = true;
    else if (cmd === 'unset GREETING') { state.value = undefined; state.exported = false; }
    else if ((match = cmd.match(/^GREETING=(\S+) dotnet/))) { state.once = match[1]; state.child = match[1]; }
    else if (cmd.startsWith('dotnet')) state.child = state.exported ? state.value : undefined;
  }
  return state;
}

function envNotes(s: Step[]) {
  return s.map((step) => {
    const out = step.out.trim();
    if (/^GREETING=\S+$/.test(step.cmd)) return `「${step.cmd}」: シェルの中に GREETING という変数を作りました。まだシェルの中だけのメモで、子のプログラムには渡りません。`;
    if (step.cmd === 'export GREETING') return '「export GREETING」: 「この変数は、これから動かす子のプログラムにも写して渡す」という印を付けます。';
    if (step.cmd === 'unset GREETING') return '「unset GREETING」: 変数を消します。';
    if (step.cmd.startsWith('GREETING=')) return `「${step.cmd}」: コマンドの前に書いた変数は、その 1 回の子のプログラムにだけ渡ります。出力は「${out}」でした。`;
    if (step.cmd.startsWith('echo')) return `「${step.cmd}」: シェルの中の値は「${out}」のままです。1 回だけ渡した値は、シェルには残りません。`;
    return `「${step.cmd}」: dotnet は子のプログラムとして動き、写してもらった環境変数だけを読めます。出力は「${out}」でした。`;
  });
}

function renderEnv(stage: HTMLElement, step: number, s: Step[]) {
  const view = root(stage);
  const current = s[step]!;
  const state = envModel(s, step);
  view.append(command(current));
  const row = el('div', 'msv-row');
  const shell = box('シェル(bash)', { sub: '自分の変数を持つ', active: !current.cmd.startsWith('dotnet') && !current.cmd.startsWith('GREETING=おはよう') });
  const vars = el('div', 'msv-vars');
  const line = el('div', 'msv-var');
  line.append(el('code', '', state.value === undefined ? 'GREETING なし' : `GREETING=${state.value}`));
  if (state.value !== undefined) line.append(badge(state.exported ? 'export 済み: 子へ写す' : 'シェルの中だけ', state.exported ? 'value' : 'neutral'));
  vars.append(line);
  shell.append(vars);
  const runs = current.cmd.includes('dotnet');
  const child = box('dotnet run greet.cs(子のプログラム)', { sub: '起動したときに環境変数の写しをもらう', active: runs, tone: runs ? undefined : 'muted' });
  if (runs) {
    child.append(el('div', 'msv-var', state.child === undefined ? 'もらった GREETING: なし' : `もらった GREETING: ${state.child}`));
    child.append(lines(current.out));
  }
  row.append(shell, child);
  view.append(row);
  if (current.cmd.startsWith('echo')) {
    const screen = box('画面', { tone: 'value' });
    screen.append(lines(current.out));
    view.append(screen);
  }
}

// ---- path-search -------------------------------------------------------------------------------------

interface Search { name: string; folders: string[]; found?: string; note: string; out: string }

function searches(s: Step[]): Search[] {
  const byCmd = (cmd: string, from = 0) => s.slice(from).find((step) => step.cmd === cmd)!;
  const before = byCmd('echo $PATH').out.trim().split(':');
  const changed = s.findIndex((step) => step.cmd.startsWith('PATH='));
  const after = byCmd('echo $PATH', changed).out.trim().split(':');
  const where = (cmd: string) => byCmd(cmd).out.trim();
  const folderOf = (file: string) => file.slice(0, file.lastIndexOf('/'));
  const missing = byCmd('hello-cs');
  return [
    { name: 'ls', folders: before, found: folderOf(where('which ls')), note: `which ls は「${where('which ls')}」と答えました。`, out: where('which ls') },
    { name: 'dotnet', folders: before, found: folderOf(where('which dotnet')), note: `which dotnet は「${where('which dotnet')}」と答えました。`, out: where('which dotnet') },
    { name: 'hello-cs', folders: before, note: `どの場所にも無いので「${missing.out.trim()}」(コマンドが見つからない)になりました。`, out: missing.out.trim() },
    { name: 'hello-cs', folders: after, found: folderOf(where('which hello-cs')), note: `PATH の先頭に ~/bin を足したので、今度は 1 番目で見つかります。which hello-cs は「${where('which hello-cs')}」です。`, out: where('which hello-cs') },
  ];
}

function pathNotes(s: Step[]) {
  return searches(s).map((search, index) => {
    const order = search.folders.join(' → ');
    const lead = index === 3 ? `PATH を「${search.folders.join(':')}」に変えたあと、` : `PATH は「${search.folders.join(':')}」です。`;
    return `${lead}「${search.name}」と打つと、シェルは ${order} の順に、その名前のプログラムを探します。${search.note}`;
  });
}

function renderPath(stage: HTMLElement, step: number, s: Step[]) {
  const view = root(stage);
  const search = searches(s)[step]!;
  view.append(command({ dir: '~', cmd: search.name }));
  const list = el('ol', 'msv-shelves');
  let found = false;
  for (const folder of search.folders) {
    const item = el('li');
    item.append(el('span', 'msv-mono', folder));
    if (found) {
      item.dataset.state = 'skip';
      item.append(badge('見ない', 'neutral'));
    } else if (folder === search.found) {
      found = true;
      item.dataset.state = 'hit';
      item.append(badge('ここにあった', 'value'));
    } else {
      item.dataset.state = 'miss';
      item.append(badge('無い', 'warning'));
    }
    list.append(item);
  }
  view.append(list);
  const result = box(found ? '動かすプログラム' : '結果', { tone: found ? 'value' : 'warning' });
  result.append(lines(search.out));
  view.append(result);
}

// ---- signals -----------------------------------------------------------------------------------------

const states = ['前で実行中', '後ろで実行中', '止まっている', '終わった'] as const;

function signalSteps(s: Step[], term: Step[]) {
  const jobsAfter = (from: number) => s.slice(from).find((step) => step.cmd === 'jobs')!.out.trim();
  const code = (steps: Step[]) => steps.find((step) => step.cmd === 'echo $?')!.out.trim();
  return [
    { state: 0, cmd: 'sleep 30', note: '「sleep 30」は 30 秒待つだけのプログラムです。& を付けずに動かすと、終わるまでシェルは次のコマンドを受け付けません(前で実行中)。ここで Ctrl-C を押すと、INT(中断)の合図が送られて止まります。' },
    { state: 1, cmd: s[0]!.cmd, note: `「${s[0]!.cmd}」: 最後に & を付けると、後ろで動かしたまま、すぐ次のコマンドを打てます。` },
    { state: 2, cmd: s[1]!.cmd, note: `「${s[1]!.cmd}」: TSTP の合図で一時停止します(前で動いているときに Ctrl-Z を押したときと同じ合図)。jobs は「${jobsAfter(2)}」と答えました。` },
    { state: 1, cmd: s[3]!.cmd, note: `「${s[3]!.cmd}」: bg で、止まっているジョブを後ろで再開します。jobs は「${jobsAfter(4)}」です。fg なら前に戻します。` },
    { state: 3, cmd: s[5]!.cmd, note: `「${s[5]!.cmd}」: INT は Ctrl-C と同じ合図です。sleep は終わり、終了コードは ${code(s)}(128 + 合図の番号 2)でした。` },
    { state: 3, cmd: term.find((step) => step.cmd.startsWith('kill'))!.cmd, note: `合図を書かない kill は TERM(終わってください)を送ります。別の例では終了コードが ${code(term)}(128 + 15)になりました。` },
  ];
}

function renderSignals(stage: HTMLElement, step: number, s: Step[], term: Step[]) {
  const view = root(stage);
  const current = signalSteps(s, term)[step]!;
  view.append(command({ dir: '~', cmd: current.cmd }));
  const grid = el('div', 'msv-states');
  states.forEach((name, index) => {
    const node = box(name, {
      active: index === current.state,
      sub: ['Ctrl-C で終わる、Ctrl-Z で止まる', 'jobs に Running と出る', 'jobs に Stopped と出る', '終了コードが残る'][index],
    });
    if (index === current.state) node.append(badge('今この状態'));
    grid.append(node);
  });
  view.append(grid);
}

// ---- regex -------------------------------------------------------------------------------------------

function regexPattern(cmd: string) {
  return cmd.match(/s\/(.*)\/\[&\]\/g/)?.[1] ?? '';
}

const regexMeaning: Record<string, string> = {
  ab: '文字どおり「ab」が並んでいる所',
  'a.c': '. は「どれか 1 文字」。a と c の間に 1 文字ある所',
  'ab*c': '* は「直前の文字が 0 回以上」。a と c の間に b が何個あってもよい(0 個でもよい)',
  'ab+c': '+ は「直前の文字が 1 回以上」。b が 1 個も無い ac には当たらない',
  'ab{2}c': '{2} は「直前の文字がちょうど 2 回」',
  'c[ao]t': '[ao] は「a か o のどちらか 1 文字」',
  '[0-9]+': '[0-9] は数字 1 文字。+ で「数字が 1 個以上続く所」',
  '^user': '^ は「行の先頭」。行の頭にある user だけ',
  '[0-9]+$': '$ は「行の終わり」。行の最後に続く数字だけ',
  '(root|admin)': '( | ) は「どちらか」。root か admin',
  '.*from': '.* は「何でも、できるだけ長く」。行の頭から from までを丸ごと取る',
};

function regexNotes(s: Step[]) {
  return s.slice(1).map((step) => {
    const pattern = regexPattern(step.cmd);
    const hits = (step.out.match(/\[[^\]]*\]/g) ?? []).length;
    return `パターン「${pattern}」: ${regexMeaning[pattern] ?? ''}。sed で当たった所を [ ] で囲むと、${hits} か所が囲まれました。`;
  });
}

function renderRegex(stage: HTMLElement, step: number, s: Step[]) {
  const view = root(stage);
  const current = s[step + 1]!;
  view.append(command(current));
  const pattern = box(`パターン: ${regexPattern(current.cmd)}`, { active: true });
  pattern.append(el('div', 'msv-sub', regexMeaning[regexPattern(current.cmd)] ?? ''));
  view.append(pattern);
  const pre = el('pre', 'msv-lines');
  // sed が [ ] で囲んだ所を、印(mark)に置き換えて見せます。見本の文には [ ] が無いので取り違えません。
  for (const part of current.out.replace(/\n$/, '').split(/(\[[^\]]*\])/)) {
    if (part.startsWith('[') && part.endsWith(']')) pre.append(el('mark', '', part.slice(1, -1)));
    else pre.append(document.createTextNode(part));
  }
  const sample = box('regex-sample.txt(当たった所に印)');
  sample.append(pre);
  view.append(sample);
}

// ---- sort-uniq ---------------------------------------------------------------------------------------

function sortNotes(s: Step[]) {
  return [
    `元の names.txt です。同じ名前が離れた行に散らばっています(${countLines(s[0]!.out)} 行)。`,
    '「sort」で並べ替えると、同じ名前が隣どうしに集まります。',
    '「uniq -c」は、隣どうしで同じ行を 1 行にまとめ、何行あったかを頭に付けます。',
    '最後の「sort -nr」は、頭の数を数として(-n)大きい順に(-r)並べます。いちばん多い名前が一番上に来ます。',
    `並べ替えずに「uniq -c」だけを使うと、隣どうしの同じ行しかまとめないので、どれも 1 回と数えてしまいます(${countLines(s[4]!.out)} 行のまま)。`,
  ];
}

function nameList(text: string) {
  const list = el('ul', 'msv-list');
  for (const line of text.replace(/\n$/, '').split('\n')) {
    const item = el('li', 'msv-name', line);
    item.dataset.name = line.trim().split(/\s+/).at(-1) ?? '';
    list.append(item);
  }
  return list;
}

function renderSort(stage: HTMLElement, step: number, s: Step[]) {
  const view = root(stage);
  const titlesByStage = ['names.txt', '| sort', '| uniq -c', '| sort -nr'];
  if (step === 4) {
    view.append(command(s[4]!));
    const row = el('div', 'msv-stages');
    const original = box('names.txt');
    original.append(nameList(s[0]!.out));
    const wrong = box('uniq -c だけ', { tone: 'warning', active: true });
    wrong.append(nameList(s[4]!.out));
    row.append(original, wrong);
    view.append(row);
    return;
  }
  view.append(command(s[step]!));
  const row = el('div', 'msv-stages');
  titlesByStage.forEach((title, index) => {
    const column = box(title, { active: index === step });
    column.append(nameList(s[index]!.out));
    if (index > step) column.dataset.hidden = '';
    row.append(column);
  });
  view.append(row);
}

// ---- awk-fields --------------------------------------------------------------------------------------

function fieldsOf(out: string) {
  return out.replace(/\n$/, '').split('\n').map((line) => {
    const space = line.indexOf(' ');
    return { name: line.slice(0, space), value: line.slice(space + 1) };
  });
}

function awkNotes(s: Step[]) {
  const fields = fieldsOf(s.find((step) => step.cmd.includes('NF'))!.out);
  const pick = s.find((step) => step.cmd.includes('$3, $6'))!;
  const filter = s.find((step) => step.cmd.includes('$1 >= 30'))!;
  const sum = s.find((step) => step.cmd.includes('sum'))!;
  return [
    `awk は入力を 1 行ずつ読み、空白で区切った言葉に $1, $2 … と番号を付けます。ssh.log の 1 行目は ${fields.length} 個に分かれました。`,
    `「{print $3, $6}」は 3 番目と 6 番目だけを出します。出力は「${pick.out.trim()}」でした。`,
    `counts.txt の行は「数 名前」の形なので、$1 が回数、$2 が名前です(行の頭の空白は数えません)。「$1 >= 30」のように条件を前に書くと、当てはまる行だけを処理します。名前が ${countLines(filter.out)} 個出ました。`,
    `END { … } は、全部の行を読み終えてから 1 回だけ動きます。回数を足し合わせると ${sum.out.trim()} になりました。`,
  ];
}

function renderAwk(stage: HTMLElement, step: number, s: Step[]) {
  const view = root(stage);
  const fieldStep = s.find((step) => step.cmd.includes('NF'))!;
  const fields = fieldsOf(fieldStep.out);
  if (step <= 1) {
    const current = step === 0 ? fieldStep : s.find((item) => item.cmd.includes('$3, $6'))!;
    view.append(command(current));
    const list = el('ol', 'msv-fields');
    for (const field of fields) {
      const item = el('li');
      item.append(el('span', '', field.name), el('span', '', field.value));
      if (step === 1 && (field.name === '$3' || field.name === '$6')) item.dataset.active = '';
      list.append(item);
    }
    view.append(list);
    if (step === 1) {
      const screen = box('画面', { tone: 'value' });
      screen.append(lines(current.out));
      view.append(screen);
    }
    return;
  }
  const current = step === 2 ? s.find((item) => item.cmd.includes('$1 >= 30'))! : s.find((item) => item.cmd.includes('sum'))!;
  const counts = s.find((item) => item.cmd.startsWith("awk '{print $2}'"))!;
  view.append(command(current));
  const row = el('div', 'msv-row');
  const source = box('counts.txt の $2(名前)', { sub: 'awk \'{print $2}\' counts.txt の出力' });
  source.append(lines(counts.out));
  const screen = box(step === 2 ? '$1 >= 30 の行の $2' : 'END で出した合計', { tone: 'value', active: true });
  screen.append(lines(current.out));
  row.append(source, screen);
  view.append(row);
}

// ---- module ------------------------------------------------------------------------------------------

export default {
  title: 'シェルとコマンドラインの図',
  summary: 'ターミナルとシェルとプログラムの関係、フォルダの木と今いる場所、出力の行き先、パイプ、環境変数、PATH の探し方、プロセスへの合図、正規表現が当たる所、sort と uniq の段ごとの中身、awk の区切りを、記録した本物の出力で段階ごとに確かめます。',
  mount(el, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'layers';
    const s = props.steps as Step[] | undefined;
    const mode = props.mode === 'stderr' ? 'stderr' : 'file';
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    switch (kind) {
      case 'layers': {
        const data = need(s, 2, kind);
        notes = () => layersNotes(data);
        render = (stage, step) => renderLayers(stage, step, data);
        break;
      }
      case 'tree': {
        const data = need(s, 2, kind);
        notes = () => treeNotes(data);
        render = (stage, step) => renderTree(stage, step, data);
        break;
      }
      case 'redirect': {
        if (mode === 'stderr') {
          const data = need(s, 8, kind);
          notes = () => redirectErrNotes(data);
          render = (stage, step) => renderRedirectErr(stage, step, data);
        } else {
          const data = need(s, 6, kind);
          const input = need(props.input as Step[] | undefined, 2, kind);
          notes = () => redirectFileNotes(data, input);
          render = (stage, step) => renderRedirectFile(stage, step, data, input);
        }
        break;
      }
      case 'pipe': {
        const data = need(s, 3, kind);
        notes = () => pipeNotes(data);
        render = (stage, step) => renderPipe(stage, step, data);
        break;
      }
      case 'env': {
        const data = need(s, 2, kind);
        notes = () => envNotes(data);
        render = (stage, step) => renderEnv(stage, step, data);
        break;
      }
      case 'path-search': {
        const data = need(s, 8, kind);
        notes = () => pathNotes(data);
        render = (stage, step) => renderPath(stage, step, data);
        break;
      }
      case 'signals': {
        const data = need(s, 8, kind);
        const term = need(props.term as Step[] | undefined, 4, kind);
        notes = () => signalSteps(data, term).map(({ note }) => note);
        render = (stage, step) => renderSignals(stage, step, data, term);
        break;
      }
      case 'regex': {
        const data = need(s, 2, kind);
        notes = () => regexNotes(data);
        render = (stage, step) => renderRegex(stage, step, data);
        break;
      }
      case 'sort-uniq': {
        const data = need(s, 5, kind);
        notes = () => sortNotes(data);
        render = (stage, step) => renderSort(stage, step, data);
        break;
      }
      case 'awk-fields': {
        const data = need(s, 6, kind);
        notes = () => awkNotes(data);
        render = (stage, step) => renderAwk(stage, step, data);
        break;
      }
    }
    const description = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    return mountPlayer(el, ctx, {
      title: titles[kind],
      summary: description,
      steps: notes,
      render: (stage, step) => render(stage, step),
    });
  },
} satisfies VizModule;
