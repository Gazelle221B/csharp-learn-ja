// Missing Semester 第6回(デバッグとプロファイリング)の図です。
// 変数の値・例外の行・かかった時間は、sessions.json に記録した本物の出力から読みます。
// 時間は動かすたびに変わるので、図では「例」と断り、照合では数を除いた形だけを確かめています。
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { type Step, arrow, badge, box, codeView, command, el, lines, need, root, text } from './tools-lib';

const kinds = ['breakpoint', 'stack', 'time-bars', 'streams', 'log-levels', 'step-keys'] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  breakpoint: 'ブレークポイントで止めて、変数を見る',
  stack: '例外の知らせを、下から上へ読む',
  'time-bars': 'どこで時間を使っているか(棒の長さで比べる)',
  streams: '2 つの出口と、それぞれの行き先',
  'log-levels': 'LOG_LEVEL で、出る行がどう変わるか',
  'step-keys': 'F10 と F11 の違い(メソッドを呼ぶ行で)',
};

const textLines = (out: string) => out.replace(/\n$/, '').split('\n').filter((line) => line !== '');

// ---- streams -----------------------------------------------------------------------------------------
// average-debug.cs の 2 つの出口(1 番 = 結果、2 番 = 途中の値)と、2> で変えた行き先を並べる。
// 1 番の中身は 2> /dev/null の画面、2 番の中身は cat trace.txt の画面から取る(どちらも記録した本物)。

interface Streams { runs: Step[]; result: string; trace: string }

type Target = { kind: 'screen' } | { kind: 'discard' } | { kind: 'file'; name: string };

function targetOf(cmd: string): Target {
  const match = cmd.match(/2> (\S+)/);
  if (!match) return { kind: 'screen' };
  return match[1] === '/dev/null' ? { kind: 'discard' } : { kind: 'file', name: match[1]! };
}

function targetLabel(target: Target) {
  if (target.kind === 'screen') return '→ 画面';
  if (target.kind === 'discard') return '→ 捨てる(/dev/null)';
  return `→ ファイル ${target.name}`;
}

function readStreams(runs: Step[]): Streams {
  const result = runs.find((run) => targetOf(run.cmd).kind === 'discard')?.out ?? '';
  const trace = runs.find((run) => run.cmd.startsWith('cat '))?.out ?? '';
  return { runs, result, trace };
}

function streamNotes(data: Streams) {
  const [both, discard, file, cat] = data.runs;
  const count = textLines(data.trace).length;
  const name = (targetOf(file!.cmd) as { name?: string }).name ?? '';
  return [
    `「${both!.cmd}」です。Console.WriteLine は 1 番の出口(結果)へ、★の Console.Error.WriteLine は 2 番の出口(エラー用)へ出します。何も書かないと、どちらの行き先も画面なので、${count} 行の途中の値と結果が混ざって見えます。`,
    `「2> /dev/null」は、2 番の出口の行き先を、捨てる場所に変えます。1 番はそのまま画面なので、画面には「${textLines(discard!.out).join(' ')}」だけが残りました。`,
    `「2> ${name}」は、2 番の行き先をファイルに変えます。画面は 1 番の結果だけで、途中の値の ${count} 行は ${name} に入りました。`,
    `「${cat!.cmd}」で中身を見ると、2 番に出した ${count} 行がそのまま入っています。結果を汚さずに、途中の値をあとから読めます。`,
  ];
}

function renderStreams(stage: HTMLElement, step: number, data: Streams) {
  const view = root(stage);
  const run = data.runs[Math.min(step, data.runs.length - 1)]!;
  view.append(command(run));
  const reading = step >= 3;
  const target = reading ? targetOf(data.runs[2]!.cmd) : targetOf(run.cmd);
  const row = el('div', 'msv-row');
  const result = box('1 番の出口(結果)', { sub: 'Console.WriteLine', active: !reading });
  result.append(lines(data.result), badge('→ 画面', 'value'));
  const trace = box('2 番の出口(途中の値)', { sub: 'Console.Error.WriteLine(★の行)', active: true, tone: target.kind === 'screen' ? undefined : 'value' });
  trace.append(lines(data.trace), badge(targetLabel(target), target.kind === 'discard' ? 'neutral' : 'accent'));
  row.append(result, trace);
  view.append(row, arrow());
  const shownHead = reading ? `${(target as { name?: string }).name ?? ''} の中身` : '画面に出た文字';
  const screen = box(shownHead, { tone: reading ? 'value' : undefined, active: true });
  screen.append(lines(run.out));
  if (target.kind === 'discard') screen.append(badge('2 番の行は捨てられて、どこにも残らない', 'neutral'));
  if (target.kind === 'file' && !reading) screen.append(badge(`2 番の行は ${target.name} へ`, 'accent'));
  view.append(screen);
}

// ---- log-levels --------------------------------------------------------------------------------------
// log.cs を LOG_LEVEL を変えて 3 回動かした記録から、どの段階の行が出て、どれが出なかったかを並べる。
// 段階の順と、決めないときの段階は、log.cs の中身から読む。

interface LogLine { level: string; text: string }
interface LogRun { run: Step; threshold: string; shown: LogLine[] }
interface LogData { order: string[]; fallback: string; all: LogLine[]; runs: LogRun[]; result: string }

function readLogLines(out: string): LogLine[] {
  return [...out.matchAll(/^\[(\w+)\] (.*)$/gm)].map((match) => ({ level: match[1]!, text: match[2]! }));
}

function readLog(source: string, runs: Step[]): LogData {
  const ranks = [...source.matchAll(/\{ "(\w+)", (\d+) \}/g)].map((match) => ({ name: match[1]!, rank: Number(match[2]) }));
  const order = ranks.sort((a, b) => a.rank - b.rank).map(({ name }) => name);
  const fallback = source.match(/GetEnvironmentVariable\("LOG_LEVEL"\) \?\? "(\w+)"/)?.[1] ?? '';
  if (order.length < 2 || !order.includes(fallback)) throw new Error('log-levels の図には、段階の順と決めないときの段階が書かれた log.cs が必要です');
  const parsed = runs.map((run) => ({ run, threshold: run.cmd.match(/LOG_LEVEL=(\w+)/)?.[1] ?? fallback, shown: readLogLines(run.out) }));
  const all = parsed.reduce((most, item) => (item.shown.length > most.length ? item.shown : most), [] as LogLine[]);
  // 記録が「選んだ段階より軽い行は出ない」と合っているかを確かめる(合わなければ図を出さない)。
  for (const item of parsed) {
    const expected = all.filter((line) => order.indexOf(line.level) >= order.indexOf(item.threshold));
    if (expected.map((line) => line.text).join('\n') !== item.shown.map((line) => line.text).join('\n')) {
      throw new Error(`log-levels: 「${item.run.cmd}」の記録が、段階の決まりと合いません`);
    }
  }
  const result = textLines(runs[0]!.out).find((line) => !line.startsWith('[')) ?? '';
  return { order, fallback, all, runs: parsed, result };
}

function logNotes(data: LogData) {
  const lightest = data.order[0]!;
  const heaviest = data.order.at(-1)!;
  return data.runs.map((item, index) => {
    const hidden = data.all.length - item.shown.length;
    const tail = index === data.runs.length - 1 ? `どの段階でも、結果の「${data.result}」は 1 番の出口から同じように出ます。` : '';
    if (!/LOG_LEVEL=/.test(item.run.cmd)) {
      return `LOG_LEVEL を決めずに動かしました。log.cs は、決めないときを「${data.fallback}」にしています。${data.fallback} とそれより重い段階の ${item.shown.length} 行が出て、軽い ${hidden} 行は出ません。${tail}`;
    }
    if (item.threshold === lightest) return `LOG_LEVEL=${lightest} は、いちばん軽い段階から全部です。${item.shown.length} 行すべてが出て、どの点数を足したかまで分かります。${tail}`;
    if (item.threshold === heaviest) return `LOG_LEVEL=${heaviest} は、いちばん重い段階だけです。失敗を知らせる ${item.shown.length} 行だけが出ます。${tail}`;
    return `LOG_LEVEL=${item.threshold} では、${item.shown.length} 行が出て、${hidden} 行は出ません。${tail}`;
  });
}

function renderLog(stage: HTMLElement, step: number, data: LogData) {
  const view = root(stage);
  const item = data.runs[step]!;
  view.append(command(item.run));
  const ladder = box('段階(右ほど重い)', { sub: `LOG_LEVEL=${item.threshold} → ${item.threshold} から右を出す`, active: true });
  const chips = el('div', 'msv-chips');
  data.order.forEach((level, index) => {
    if (index > 0) chips.append(el('span', 'msv-sub', '<'));
    const chip = el('span', 'msv-chip-file', data.order.indexOf(level) >= data.order.indexOf(item.threshold) ? `${level}(出す)` : `${level}(出さない)`);
    if (data.order.indexOf(level) >= data.order.indexOf(item.threshold)) chip.dataset.state = 'ready';
    chips.append(chip);
  });
  ladder.append(chips);
  view.append(ladder);
  const list = el('ol', 'msv-stack');
  let cursor = 0;
  for (const line of data.all) {
    const shown = item.shown[cursor]?.text === line.text;
    if (shown) cursor++;
    const entry = el('li', '', `${shown ? '出る' : '出ない'} — [${line.level}] ${line.text}`);
    if (shown) entry.dataset.active = '';
    else entry.dataset.dim = '';
    list.append(entry);
  }
  const logs = box(`2 番の出口のログ(${item.shown.length} / ${data.all.length} 行)`, { tone: 'value' });
  logs.append(list);
  const result = box('1 番の出口(結果)', { sub: '段階を変えても同じ' });
  result.append(lines(data.result));
  view.append(logs, result);
}

// ---- step-keys ---------------------------------------------------------------------------------------
// log.cs の Log を呼ぶ行で止めたとき、F10 と F11 で次にどこへ進むかを描く。
// 画面に出る行は、LOG_LEVEL を決めずに動かした記録(l6-log の 1 回目)の 1 行目から取る。

interface StepKeys { source: string; call: number; next: number; open: number; write: number; close: number; kind: string; message: string; level: string; rank: Map<string, number>; printed: string }

function readStepKeys(source: string, run: Step): StepKeys {
  const all = source.split('\n');
  const call = all.findIndex((line) => /^Log\("/.test(line)) + 1;
  const next = call + all.slice(call).findIndex((line) => line.trim() !== '') + 1;
  const head = all.findIndex((line) => /^void Log\(/.test(line)) + 1;
  const open = head + 1;
  const write = all.findIndex((line) => line.includes('Console.Error.WriteLine')) + 1;
  const close = write + 1;
  const printed = textLines(run.out)[0] ?? '';
  const match = printed.match(/^\[(\w+)\] (.*)$/);
  const level = source.match(/GetEnvironmentVariable\("LOG_LEVEL"\) \?\? "(\w+)"/)?.[1] ?? '';
  const rank = new Map([...source.matchAll(/\{ "(\w+)", (\d+) \}/g)].map((item) => [item[1]!, Number(item[2])]));
  if (!call || !head || !write || !match || all[open - 1]?.trim() !== '{' || all[close - 1]?.trim() !== '}') {
    throw new Error('step-keys の図には、Log を呼ぶ行と Log の中身が書かれた log.cs と、その記録が必要です');
  }
  return { source, call, next, open, write, close, kind: match[1]!, message: match[2]!, level, rank, printed };
}

function stepKeyNotes(data: StepKeys) {
  const callText = data.source.split('\n')[data.call - 1]!.trim();
  return [
    `${data.call} 行目「${callText}」に赤い丸を置いて F5 で動かし、止まった所です。この行は、自分で作った Log を呼びます。画面には、まだ何も出ていません。`,
    `ここで F10 を押すと、Log の中では止まらずに、Log を丸ごと動かして ${data.next} 行目へ進みます。その間に、画面に「${data.printed}」が 1 行出ました。`,
    `${data.call} 行目に戻って、今度は F11 を押した場合です。Log の中に入り、${data.open} 行目の { で止まります。変数の欄には、Log が受け取った kind と message が並びます。`,
    `Log の中で F10 を続けます。条件の rank[kind] は ${data.rank.get(data.kind)}、rank[level] は ${data.rank.get(data.level)} なので中へ進み、${data.write} 行目を動かすと画面に 1 行出ます。Log の最後まで進むと、呼んだ ${data.call} 行目へ戻ってきます。中を確かめたいメソッドだけ F11 で入ります。`,
  ];
}

function renderStepKeys(stage: HTMLElement, step: number, data: StepKeys) {
  const view = root(stage);
  const keys = el('div', 'msv-chips');
  const pressed = step === 1 ? 'F10' : step === 2 ? 'F11' : step === 3 ? 'F11 の後に F10' : 'まだ押していない';
  keys.append(badge('F10: 1 行進む(呼んだメソッドは丸ごと動かす)', step === 1 || step === 3 ? 'accent' : 'neutral'),
    badge('F11: 呼んだメソッドの中に入る', step >= 2 ? 'accent' : 'neutral'));
  const legend = box('押したキー', { sub: pressed, active: step > 0 });
  legend.append(keys);
  view.append(legend);
  const hit = [data.call, data.next, data.open, data.close][step];
  const row = el('div', 'msv-row');
  const code = box('log.cs', { sub: `● は ${data.call} 行目のブレークポイント`, active: true });
  code.append(codeView(data.source, { dot: data.call, hit, range: [3, data.next] }));
  const side = el('div', 'msv-vars');
  const vars = box('変数(止まった所で見える値)', { tone: 'value', active: step >= 2 });
  const table = el('div', 'msv-vars');
  const entry = (name: string, value: string) => {
    const item = el('div', 'msv-var');
    item.append(el('code', '', name), el('span', 'msv-sub', '='), el('code', '', value));
    table.append(item);
  };
  entry('level', `"${data.level}"`);
  if (step >= 2) {
    entry('kind', `"${data.kind}"`);
    entry('message', `"${data.message}"`);
  }
  if (step === 3) {
    entry('rank[kind]', String(data.rank.get(data.kind)));
    entry('rank[level]', String(data.rank.get(data.level)));
  }
  vars.append(table);
  const screen = box('画面', { tone: step === 1 || step === 3 ? 'value' : undefined, active: step === 1 || step === 3 });
  screen.append(lines(step === 1 || step === 3 ? data.printed : '(まだ何も出ていない)'));
  side.append(vars, screen);
  row.append(code, side);
  view.append(row);
  view.append(badge(step === 0 ? `次に動くのは ${data.call} 行目` : `今いる所: ${hit} 行目`, 'accent'));
}

// ---- breakpoint --------------------------------------------------------------------------------------
// average.cs の total += scores[i]; で止め、1 行進めた後の変数を、記録した途中の様子(★の行)から並べる。

interface Stop { i: number; value: number; total: number }

function readStops(out: string): Stop[] {
  return [...out.matchAll(/^i=(\d+) scores\[i\]=(\d+) total=(\d+)$/gm)].map((match) => ({
    i: Number(match[1]), value: Number(match[2]), total: Number(match[3]),
  }));
}

function breakpointNotes(source: string, stops: Stop[], result: string, scores: number[]) {
  const line = lineOf(source, 'total += scores[i];');
  const first = stops[0]!;
  const last = stops.at(-1)!;
  return [
    `VS Code で ${line} 行目「total += scores[i];」の左を押すと、赤い丸(ブレークポイント)が付きます。F5 で動かすと、プログラムはこの行に来るたびに止まります。`,
    ...stops.map((stop, index) => `${index + 1} 回目に止まり、F10 で 1 行進めた所です。i は ${stop.i}、scores[i] は ${stop.value}、total は ${stop.total} です。${index === 0 && first.i !== 0 ? `1 回目なのに i が ${first.i} です。scores[0] の ${scores[0]} は、まだ一度も足されていません。` : ''}`),
    `ループが終わると total は ${last.total} で、${scores.length} で割って「${result}」です。足されなかった scores[0] が原因でした。i を 0 から始めれば直ります。`,
  ];
}

function lineOf(source: string, needle: string) {
  return source.split('\n').findIndex((line) => line.includes(needle)) + 1;
}

function renderBreakpoint(stage: HTMLElement, step: number, source: string, stops: Stop[], result: string, scores: number[]) {
  const view = root(stage);
  const line = lineOf(source, 'total += scores[i];');
  const stop = step >= 1 && step <= stops.length ? stops[step - 1] : undefined;
  const done = step > stops.length;
  const row = el('div', 'msv-row');
  const code = box('average.cs', { sub: '● はブレークポイント', active: Boolean(stop) });
  code.append(codeView(source, { dot: line, hit: stop ? line : done ? lineOf(source, 'Console.WriteLine') : undefined }));
  const vars = box('変数(止まった所で見える値)', { tone: 'value', active: Boolean(stop) });
  const table = el('div', 'msv-vars');
  const entry = (name: string, value: string) => {
    const item = el('div', 'msv-var');
    item.append(el('code', '', name), el('span', 'msv-sub', '='), el('code', '', value));
    table.append(item);
  };
  if (stop) {
    entry('i', String(stop.i));
    entry('scores[i]', String(stop.value));
    entry('total', String(stop.total));
  } else if (done) {
    entry('total', String(stops.at(-1)!.total));
    entry('出力', result);
  } else {
    table.append(el('div', 'msv-sub', 'まだ止まっていません'));
  }
  vars.append(table);
  row.append(code, vars);
  view.append(row);
  const cells = el('ol', 'msv-fields');
  scores.forEach((value, index) => {
    const item = el('li');
    item.append(el('span', '', `[${index}]`), el('span', '', String(value)));
    const visited = stops.slice(0, done ? stops.length : step).some((item) => item.i === index);
    if (visited) item.dataset.active = '';
    cells.append(item);
  });
  const array = box('scores(通った番号に色)', { tone: done ? 'warning' : undefined });
  array.append(cells);
  if (done) array.append(badge(`[0] の ${scores[0]} を一度も通っていない`, 'warning'));
  view.append(array);
}

// ---- stack -------------------------------------------------------------------------------------------

interface Frame { method: string; line: number; raw: string }

function readCrash(out: string) {
  const [head = ''] = out.split('\n');
  const name = head.match(/Unhandled exception\. ([\w.]+): (.*)$/);
  const frames: Frame[] = [...out.matchAll(/^\s+at (.+?) in .+?:line (\d+)$/gm)].map((match) => ({
    method: match[1]!, line: Number(match[2]), raw: match[0].trim(),
  }));
  return { type: name?.[1] ?? '', message: name?.[2] ?? '', frames };
}

function friendly(method: string) {
  const local = method.match(/g__(\w+)\|/);
  if (local) return `${local[1]}(ローカル関数)`;
  return method.includes('<Main>$') ? 'トップレベルの文(Main)' : method;
}

function stackNotes(crash: ReturnType<typeof readCrash>, source: string) {
  const [top, bottom] = crash.frames;
  const code = (line: number) => source.split('\n')[line - 1]?.trim() ?? '';
  return [
    `1 行目は、起きた例外の名前と説明です。${crash.type} は「配列の外の番号を読もうとした」という知らせです。`,
    `その下の at の行は、止まった所から順に並んでいます。いちばん上は ${friendly(top!.method)} の中の ${top!.line} 行目「${code(top!.line)}」です。名前の g__Sum の所が、作った Sum を表しています。`,
    `次の at は、その Sum を呼んだ所です。${friendly(bottom!.method)} の ${bottom!.line} 行目「${code(bottom!.line)}」です。下から上へ読むと、呼んだ順になります。`,
    `${top!.line} 行目で読んだ番号を考えます。ループの条件が i <= values.Length なので、i は 3 まで進みます。3 個の配列の番号は 0〜2 なので、values[3] が外でした。`,
  ];
}

function renderStack(stage: HTMLElement, step: number, crash: ReturnType<typeof readCrash>, source: string, run: Step) {
  const view = root(stage);
  view.append(command(run));
  const row = el('div', 'msv-row');
  const frames = box('呼び出しの積み重ね(上が最後に呼んだもの)', { active: step >= 1 });
  const list = el('ol', 'msv-stack');
  const head = el('li', '', `${crash.type}: ${crash.message}`);
  if (step === 0) head.dataset.active = '';
  else head.dataset.dim = '';
  list.append(head);
  crash.frames.forEach((frame, index) => {
    const item = el('li', '', `${friendly(frame.method)} — ${frame.line} 行目`);
    if (step === index + 1 || (step === 3 && index === 0)) item.dataset.active = '';
    else if (step === 0) item.dataset.dim = '';
    list.append(item);
  });
  frames.append(list);
  const focus = step === 2 ? crash.frames[1]! : crash.frames[0]!;
  const code = box('crash.cs', { tone: step === 3 ? 'warning' : undefined, active: step >= 1 });
  code.append(codeView(source, { hit: step >= 1 ? focus.line : undefined }));
  row.append(frames, code);
  view.append(row);
  if (step === 0 || step === 3) {
    const screen = box(step === 0 ? '画面に出た知らせ' : '読む所', { tone: 'warning' });
    screen.append(lines(step === 0 ? run.out : `i <= values.Length → i = 0, 1, 2, 3\nvalues の番号 → 0, 1, 2`));
    view.append(screen);
  }
}

// ---- time-bars ---------------------------------------------------------------------------------------

interface Timing { label: string; count: number; ms: number }

function readTimings(out: string) {
  const timings: Timing[] = [...out.matchAll(/^(.+?): (\d+) 個 (\d+) ms$/gm)].map((match) => ({
    label: match[1]!, count: Number(match[2]), ms: Number(match[3]),
  }));
  const verdict = out.split('\n').find((line) => /: (True|False)$/.test(line)) ?? '';
  return { timings, verdict };
}

function divisors(n: number) {
  const pairs: [number, number][] = [];
  for (let d = 1; d * d <= n; d++) if (n % d === 0) pairs.push([d, n / d]);
  return pairs;
}

function timeNotes(data: ReturnType<typeof readTimings>) {
  const [slow, fast] = data.timings;
  const ratio = Math.max(1, Math.round(slow!.ms / Math.max(fast!.ms, 1)));
  return [
    `Stopwatch で、2 つのやり方の時間を測りました。どちらも ${slow!.count} 個の素数を数えています。棒の長さは、記録したときの時間(例)です。動かすたびに数は変わります。`,
    `この記録では、n まで試すほうが ${slow!.ms} ms、√n までのほうが ${fast!.ms} ms で、およそ ${ratio} 倍の差でした。時間のほとんどを、遅いほうの割り算が使っています。`,
    `数は毎回変わっても、大小の関係は変わりません。プログラムは「${data.verdict}」と出しました。照合では、この判定の行と個数を確かめています。`,
    `なぜ √n まででよいのでしょう。36 を割り切る組は ${divisors(36).map(([a, b]) => `${a}×${b}`).join('、')} です。組の小さいほうは、いつも 6(√36)以下です。小さいほうで割り切れなければ、大きいほうも見つかりません。`,
  ];
}

function renderTimeBars(stage: HTMLElement, step: number, data: ReturnType<typeof readTimings>, run: Step) {
  const view = root(stage);
  view.append(command(run));
  if (step === 3) {
    const pairs = el('div', 'msv-route');
    pairs.append(el('span', 'msv-sub', '36 を割り切る組:'));
    for (const [a, b] of divisors(36)) pairs.append(el('span', 'msv-chip', `${a} × ${b}`));
    const card = box('小さいほうは、いつも √36 = 6 以下', { active: true });
    card.append(pairs);
    view.append(card);
    return;
  }
  const most = Math.max(...data.timings.map(({ ms }) => ms), 1);
  const bars = el('div', 'msv-bars');
  data.timings.forEach((timing, index) => {
    const bar = el('div', 'msv-bar');
    if ((step === 1 && index === 0) || step === 0) bar.dataset.active = '';
    bar.append(el('span', '', `${timing.label}: ${timing.ms} ms(例)`));
    const track = el('div', 'msv-bar-track');
    const fill = el('div', 'msv-bar-fill');
    fill.style.inlineSize = `${Math.max(1, (timing.ms / most) * 100)}%`;
    track.append(fill);
    bar.append(track);
    bars.append(bar);
  });
  const chart = box('かかった時間(棒が長いほど遅い)', { active: step < 2 });
  chart.append(bars);
  view.append(chart);
  if (step === 2) {
    const verdict = box('毎回同じになる行', { tone: 'value', active: true });
    verdict.append(lines(data.verdict));
    view.append(verdict);
  }
}

// ---- time-bars(time の 3 つの時間)-------------------------------------------------------------------
// time の出力の real・user・sys を棒にする。時間は例なので、棒の長さで大小だけを見せる。

interface Clock { cmd: string; dir: string; real: number; user: number; sys: number; inside: number }

function readClocks(runs: Step[]): Clock[] {
  return runs.map((run) => {
    const times = new Map([...run.out.matchAll(/^(real|user|sys)\t(\d+)m([\d.]+)s$/gm)]
      .map((match) => [match[1]!, Number(match[2]) * 60 + Number(match[3])]));
    const inside = [...run.out.matchAll(/ (\d+) ms$/gm)].reduce((sum, match) => sum + Number(match[1]), 0) / 1000;
    return { cmd: run.cmd, dir: run.dir, real: times.get('real') ?? NaN, user: times.get('user') ?? NaN, sys: times.get('sys') ?? NaN, inside };
  });
}

const sec = (value: number) => `${value.toFixed(3)} 秒`;

function clockNotes(clocks: Clock[]) {
  const [sleep, run] = clocks;
  return [
    `「${sleep!.cmd}」の 3 つの時間です。real は ${sec(sleep!.real)}、user は ${sec(sleep!.user)}。待つだけで計算しないので、user の棒はほとんどありません。`,
    `「${run!.cmd}」です。real は ${sec(run!.real)} なのに、user は ${sec(run!.user)} です。Git Bash の time は、dotnet のような Windows のプログラムが使った CPU の時間を数えられません。ここでは real だけを目安にします。`,
    `プログラムが Stopwatch で測った中の時間は、合わせて約 ${sec(run!.inside)} でした。real の残りは、ビルドを確かめる時間と起動の時間です。中のどこが遅いかは、time では分かりません。`,
  ];
}

function renderClocks(stage: HTMLElement, step: number, clocks: Clock[]) {
  const view = root(stage);
  const clock = clocks[Math.min(step, 1)]!;
  view.append(command(clock));
  const most = Math.max(...clocks.map(({ real }) => real), 0.001);
  const bars = el('div', 'msv-bars');
  const rows: [string, number, boolean][] = step === 2
    ? [['real(全体)', clock.real, false], ['Stopwatch で測った中', clock.inside, true]]
    : [['real', clock.real, true], ['user', clock.user, step === 0], ['sys', clock.sys, false]];
  for (const [label, value, active] of rows) {
    const bar = el('div', 'msv-bar');
    if (active) bar.dataset.active = '';
    bar.append(el('span', '', `${label}: ${sec(value)}(例)`));
    const track = el('div', 'msv-bar-track');
    const fill = el('div', 'msv-bar-fill');
    fill.style.inlineSize = `${Math.max(1, (value / most) * 100)}%`;
    track.append(fill);
    bar.append(track);
    bars.append(bar);
  }
  const chart = box(step === 2 ? 'real の中身(棒が長いほど長い時間)' : 'time の 3 つの時間(棒が長いほど長い時間)', { active: true });
  chart.append(bars);
  view.append(chart);
  if (step === 1) view.append(badge('Git Bash では user が小さく出る', 'warning'));
  if (step === 2) view.append(badge('残りはビルドの確認と起動の時間', 'value'));
}

// ---- module ------------------------------------------------------------------------------------------

export default {
  title: 'デバッグとプロファイリングの図',
  summary: 'ブレークポイントで止めたときの変数、例外の知らせの読み方、どこで時間を使っているかを、記録した本物の出力で段階ごとに確かめます。',
  mount(host, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'breakpoint';
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    switch (kind) {
      case 'breakpoint': {
        const source = text(props.source, kind);
        const run = need(props.steps as Step[] | undefined, 1, kind)[0]!;
        const stops = need(readStops(run.out), 2, kind);
        const result = run.out.split('\n').find((line) => line.startsWith('平均')) ?? '';
        const scores = (source.match(/\{([\d,\s]+)\}/)?.[1] ?? '').split(',').map((value) => Number(value.trim()));
        notes = () => breakpointNotes(source, stops, result, scores);
        render = (stage, step) => renderBreakpoint(stage, step, source, stops, result, scores);
        break;
      }
      case 'stack': {
        const source = text(props.source, kind);
        const run = need(props.steps as Step[] | undefined, 1, kind)[0]!;
        const crash = readCrash(run.out);
        if (crash.frames.length < 2) throw new Error('stack の図には 2 つ以上の at の行が必要です');
        notes = () => stackNotes(crash, source);
        render = (stage, step) => renderStack(stage, step, crash, source, run);
        break;
      }
      case 'time-bars': {
        const runs = need(props.steps as Step[] | undefined, 1, kind);
        if (runs.every((item) => /^real\t/m.test(item.out))) {
          const clocks = readClocks(need(runs, 2, kind));
          if (clocks.some(({ real, user, sys }) => [real, user, sys].some(Number.isNaN))) throw new Error('time の出力に real・user・sys の行が必要です');
          notes = () => clockNotes(clocks);
          render = (stage, step) => renderClocks(stage, step, clocks);
          break;
        }
        const run = runs[0]!;
        const data = readTimings(run.out);
        if (data.timings.length < 2 || !data.verdict) throw new Error('time-bars の図には 2 つの時間と判定の行が必要です');
        notes = () => timeNotes(data);
        render = (stage, step) => renderTimeBars(stage, step, data, run);
        break;
      }
      case 'streams': {
        const data = readStreams(need(props.steps as Step[] | undefined, 4, kind));
        if (!data.result || !data.trace || targetOf(data.runs[2]!.cmd).kind !== 'file') throw new Error('streams の図には、画面・2> /dev/null・2> ファイル・cat の 4 つの記録が必要です');
        notes = () => streamNotes(data);
        render = (stage, step) => renderStreams(stage, step, data);
        break;
      }
      case 'log-levels': {
        const data = readLog(text(props.source, kind), need(props.steps as Step[] | undefined, 2, kind));
        notes = () => logNotes(data);
        render = (stage, step) => renderLog(stage, step, data);
        break;
      }
      case 'step-keys': {
        const run = need(props.steps as Step[] | undefined, 1, kind)[0]!;
        if (/LOG_LEVEL=/.test(run.cmd)) throw new Error('step-keys の図には、LOG_LEVEL を決めずに動かした記録が必要です');
        const data = readStepKeys(text(props.source, kind), run);
        notes = () => stepKeyNotes(data);
        render = (stage, step) => renderStepKeys(stage, step, data);
        break;
      }
    }
    const description = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    return mountPlayer(host, ctx, { title: titles[kind], summary: description, steps: notes, render: (stage, step) => render(stage, step) });
  },
} satisfies VizModule;
