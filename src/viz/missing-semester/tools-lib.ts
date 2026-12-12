// Missing Semester 第4〜12回の図で共有する部品です。
// 図に出す出力は、すべて sessions.json に記録した本物の実行結果を props で受け取ります。
import './shell-viz.css';
import './tools-viz.css';

export interface Step { dir: string; cmd: string; out: string; status: number }

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text?: string) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function box(head: string, options: { sub?: string; active?: boolean; tone?: string } = {}) {
  const node = el('div', 'msv-box');
  if (options.active) node.dataset.active = '';
  if (options.tone) node.dataset.tone = options.tone;
  node.append(el('div', 'msv-head', head));
  if (options.sub) node.append(el('div', 'msv-sub', options.sub));
  return node;
}

export function lines(text: string) {
  return el('pre', 'msv-lines', text.replace(/\n$/, ''));
}

export function badge(text: string, tone: 'accent' | 'value' | 'warning' | 'neutral' = 'accent') {
  const node = el('span', 'msv-badge', text);
  node.dataset.tone = tone;
  return node;
}

export function command(step: Pick<Step, 'dir' | 'cmd'>) {
  const node = el('div', 'msv-command');
  node.append(el('span', 'msv-prompt', `${step.dir} $ `), document.createTextNode(step.cmd));
  return node;
}

export function arrow(text = '↓') {
  return el('div', 'msv-arrow', text);
}

export function root(stage: HTMLElement) {
  const node = el('div', 'msv');
  stage.append(node);
  return node;
}

export function need<T>(value: T[] | undefined, count: number, kind: string): T[] {
  if (!Array.isArray(value) || value.length < count) throw new Error(`${kind} の図には ${count} 個以上の記録が必要です`);
  return value;
}

export function text(value: unknown, kind: string): string {
  if (typeof value !== 'string' || value === '') throw new Error(`${kind} の図にはファイルの中身が必要です`);
  return value.replace(/\r\n/g, '\n');
}

export interface CodeLineOptions {
  /** 目立たせる行(1 から数える)。 */
  hit?: number;
  /** 印(●)を付ける行。 */
  dot?: number;
  /** 行ごとに、波線を引く文字の範囲 [始まり, 終わり) と重さ。 */
  marks?: { line: number; from: number; to: number; tone: 'warning' | 'error' }[];
  /** 見せる行の範囲(1 から数える、両端を含む)。 */
  range?: [number, number];
}

/** 行番号つきのコードを描きます。 */
export function codeView(source: string, options: CodeLineOptions = {}) {
  const list = el('ol', 'msv-code');
  const all = source.replace(/\n$/, '').split('\n');
  const [first, last] = options.range ?? [1, all.length];
  for (let number = first; number <= last; number++) {
    const content = all[number - 1] ?? '';
    const item = el('li');
    if (options.hit === number) item.dataset.hit = '';
    else if (options.hit !== undefined) item.dataset.dim = '';
    item.append(el('span', 'msv-dot', options.dot === number ? '●' : ''), el('span', 'msv-gutter', String(number)));
    const body = el('span', 'msv-text');
    const marks = (options.marks ?? []).filter((mark) => mark.line === number).sort((a, b) => a.from - b.from);
    let at = 0;
    for (const mark of marks) {
      body.append(document.createTextNode(content.slice(at, mark.from)));
      const span = el('span', 'msv-squiggle', content.slice(mark.from, mark.to));
      span.dataset.tone = mark.tone;
      body.append(span);
      at = mark.to;
    }
    body.append(document.createTextNode(content.slice(at) || (marks.length ? '' : ' ')));
    item.append(body);
    list.append(item);
  }
  return list;
}

/** 記録の 1 行目の「ファイル(行,列): warning コード: 説明 [場所]」を読み取ります(重なりは 1 つにします)。 */
export interface Diagnostic { file: string; line: number; column: number; level: 'warning' | 'error'; code: string; message: string; raw: string }

export function diagnostics(out: string): Diagnostic[] {
  const found = new Map<string, Diagnostic>();
  for (const raw of out.split('\n')) {
    const match = raw.match(/^(.+?)\((\d+),(\d+)\): (warning|error) (\S+): (.*?)(?: \[[^\]]*\])?$/);
    if (!match || found.has(raw)) continue;
    found.set(raw, {
      file: match[1]!, line: Number(match[2]), column: Number(match[3]), level: match[4] as 'warning' | 'error',
      code: match[5]!, message: match[6]!.trim(), raw,
    });
  }
  return [...found.values()];
}

/** 1 つの名前(英数字と _)の終わりの位置を返します。 */
export function wordEnd(line: string, from: number) {
  let at = from;
  while (at < line.length && /[\w]/.test(line[at]!)) at++;
  return at > from ? at : from + 1;
}

/** dotnet test の最後の 1 行(成功! または 失敗!)から、数を読みます。 */
export interface Tally { ok: boolean; failed: number; passed: number; total: number }

export function tally(out: string): Tally | undefined {
  const match = out.match(/^(成功|失敗)!\s+-失敗:\s+(\d+)、合格:\s+(\d+)、スキップ:\s+\d+、合計:\s+(\d+)/m);
  if (!match) return undefined;
  return { ok: match[1] === '成功', failed: Number(match[2]), passed: Number(match[3]), total: Number(match[4]) };
}
