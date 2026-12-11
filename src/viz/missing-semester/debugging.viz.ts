// Missing Semester 第6回(デバッグとプロファイリング)の図です。
// 変数の値・例外の行・かかった時間は、sessions.json に記録した本物の出力から読みます。
// 時間は動かすたびに変わるので、図では「例」と断り、照合では数を除いた形だけを確かめています。
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { type Step, badge, box, codeView, command, el, lines, need, root, text } from './tools-lib';

const kinds = ['breakpoint', 'stack', 'time-bars'] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  breakpoint: 'ブレークポイントで止めて、変数を見る',
  stack: '例外の知らせを、下から上へ読む',
  'time-bars': 'どこで時間を使っているか(棒の長さで比べる)',
};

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
  for (let d = 2; d * d <= n; d++) if (n % d === 0) pairs.push([d, n / d]);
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
    }
    const description = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    return mountPlayer(host, ctx, { title: titles[kind], summary: description, steps: notes, render: (stage, step) => render(stage, step) });
  },
} satisfies VizModule;
