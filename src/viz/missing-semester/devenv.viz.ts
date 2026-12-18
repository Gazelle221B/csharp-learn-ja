// Missing Semester 第4回(開発環境とツール)の図です。
// 警告・エラー・整形の知らせは、sessions.json に記録した dotnet build と dotnet format の本物の出力から読みます。
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import {
  type Diagnostic, type Step, arrow, badge, box, codeView, command, diagnostics, el, lines, need, root, text, wordEnd,
} from './tools-lib';

const kinds = ['lsp', 'severity', 'silence', 'format'] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  lsp: 'エディターと言語サーバーのやり取り',
  severity: '.editorconfig で知らせの重さを変える',
  silence: '知らせを消すのと、コードを直すのの違い',
  format: 'フォーマッターが空白をそろえる前と後',
};

// ---- lsp ---------------------------------------------------------------------------------------------
// エディターがファイルの中身を言語サーバーに渡し、言語サーバーが気になる所を返す。

function lspMarks(source: string, found: Diagnostic[], upTo: number) {
  const all = source.split('\n');
  return found.slice(0, upTo).map((item) => {
    const line = all[item.line - 1] ?? '';
    const from = item.column - 1;
    return { line: item.line, from, to: wordEnd(line, from), tone: item.level };
  });
}

function lspNotes(found: Diagnostic[], run: Step[]) {
  const [first, second] = found;
  const crash = run[1]!.out.split('\n').find((line) => line.includes(':line ')) ?? '';
  const crashLine = crash.match(/:line (\d+)/)?.[1] ?? '?';
  return [
    'VS Code でファイルを開くと、C# の拡張機能が「言語サーバー」という別のプログラムを動かします。エディターは、打った文字をそのつど言語サーバーに渡します。',
    `言語サーバーは、コンパイラと同じ調べ方でコードを読み、気になる所を返します。1 つ目は ${first!.line} 行目の ${first!.code} です。エディターは、その所に波線を引きます。`,
    `2 つ目は ${second!.line} 行目の ${second!.code} です。言語サーバーは、ファイルを保存しなくても、打ち変えるたびに調べ直します。`,
    `波線にマウスを置くと、説明が出ます。中身は、dotnet build が出した「${first!.code}: ${first!.message}」と同じです。エディターとコマンドは、同じ調べ方を使っています。`,
    '名前の上で F12(定義へ移動)を押すと、エディターは「この名前はどこで作られた?」と言語サーバーに聞き、答えの場所を開きます。補完(続きの候補)も同じやり方で届きます。',
    `警告は本物の知らせでした。何も入力が無いまま動かすと、${crashLine} 行目で NullReferenceException が起きて止まります。`,
  ];
}

function renderLsp(stage: HTMLElement, step: number, source: string, found: Diagnostic[], build: Step, run: Step[]) {
  const view = root(stage);
  const row = el('div', 'msv-row');
  const editor = box('エディター(VS Code)', { sub: 'Program.cs を開いている', active: step !== 4 });
  const shownMarks = step === 0 ? 0 : step === 1 ? 1 : 2;
  editor.append(codeView(source, {
    marks: lspMarks(source, found, shownMarks),
    hit: step === 5 ? found[0]!.line : undefined,
  }));
  const server = box('言語サーバー', { sub: 'コードを読んで、問いに答える', active: step >= 1 && step <= 4 });
  const messages = el('div', 'msv-vars');
  const say = (label: string, value: string) => {
    const item = el('div', 'msv-var');
    item.append(el('span', 'msv-sub', label), el('code', '', value));
    messages.append(item);
  };
  if (step === 0) say('エディター →', 'ファイルの中身');
  if (step >= 1 && step <= 3) {
    found.slice(0, step === 1 ? 1 : 2).forEach((item) => say('← 言語サーバー', `${item.line} 行目 ${item.column} 文字目: ${item.code}`));
  }
  if (step === 4) {
    say('エディター →', 'Console.WriteLine はどこ?');
    say('← 言語サーバー', '作られた場所を答える');
  }
  if (step === 5) say('dotnet run', '入力なし');
  server.append(messages);
  row.append(editor, server);
  view.append(row);
  if (step === 3) {
    const tip = box('波線にマウスを置いたときの説明', { tone: 'warning' });
    tip.append(el('div', 'msv-sub', `${found[0]!.code}: ${found[0]!.message}`));
    view.append(tip);
    const same = box('dotnet build の出力(同じ知らせ)', { tone: 'value' });
    same.append(lines(found[0]!.raw));
    view.append(command(build), same);
  }
  if (step === 5) {
    view.append(command(run[1]!));
    const screen = box('画面', { tone: 'warning', active: true });
    screen.append(lines(run[1]!.out));
    view.append(screen);
  }
}

// ---- severity ----------------------------------------------------------------------------------------
// .editorconfig に 1 行書くと、同じ CS8602 が warning から error に変わり、ビルドの終わり方が変わる。

const levels = ['none', 'silent', 'suggestion', 'warning', 'error'] as const;
const levelText: Record<(typeof levels)[number], string> = {
  none: '調べない',
  silent: '見せないが、直す手伝いはする',
  suggestion: 'エディターに小さな印',
  warning: '知らせるが、ビルドは通る',
  error: 'ビルドを止める',
};

function summaryLines(out: string) {
  return out.split('\n').filter((line) => /ビルドに(成功|失敗)しました|個の警告|エラー$/.test(line.trim())).map((line) => line.trim());
}

function severityNotes(warn: Step, strict: Step[]) {
  const before = diagnostics(warn.out).find((item) => item.code === 'CS8602')!;
  const config = strict[1]!.cmd.match(/'(.*)'/)?.[1] ?? '';
  const status = strict[4]!.out.trim();
  return [
    `何も決めないと、${before.code} の重さは「${before.level}」です。dotnet build は知らせを出しますが、ビルドは成功します。`,
    `.editorconfig に「${config}」と書くと、同じ ${before.code} が「error」になります。重さは none・silent・suggestion・warning・error と、もとの重さに戻す default から選べます。`,
    `error が 1 つでもあると、ビルドは失敗し、終了コードは ${status} です。第2回の && でつなぐと、後ろの dotnet run は動きません。`,
    `CS0219 は書いていないので、warning のままです。.editorconfig の 1 行は、名前を書いた知らせだけを変えます。VS Code の波線も同じ重さで引かれます(warning は黄色系、error は赤)。`,
  ];
}

function renderSeverity(stage: HTMLElement, step: number, warn: Step, strict: Step[]) {
  const view = root(stage);
  const current = step === 0 ? 'warning' : 'error';
  const ladder = el('div', 'msv-states');
  for (const level of levels) {
    const item = box(level, {
      sub: levelText[level],
      active: level === current && step < 3,
      tone: level === 'error' ? 'warning' : undefined,
    });
    if (level === current && step < 3) item.append(badge('CS8602 の今の重さ'));
    ladder.append(item);
  }
  view.append(ladder);
  if (step >= 1) {
    const file = box('.editorconfig', { sub: 'cat .editorconfig で見た中身', active: step === 1 });
    file.append(lines(strict[2]!.out));
    view.append(file);
  }
  const row = el('div', 'msv-row');
  const shown = step === 0 ? warn : strict[3]!;
  const result = box(step === 0 ? 'dotnet build(書く前)' : 'dotnet build(書いた後)', { tone: step === 0 ? 'value' : 'warning', active: step === 2 });
  result.append(lines(summaryLines(shown.out).join('\n')));
  if (step >= 2) result.append(badge(`echo $? → ${strict[4]!.out.trim()}`, 'warning'));
  row.append(result);
  if (step === 3) {
    const kept = box('名前を書いていない知らせ', { tone: 'value', active: true });
    kept.append(lines(diagnostics(strict[3]!.out).map((item) => `${item.level} ${item.code}`).join('\n')));
    row.append(kept);
  }
  view.append(row);
}

// ---- silence -----------------------------------------------------------------------------------------
// 同じ「入力なし」で、そのまま・none で消す・コードを直す、の 3 通りの知らせの数と動いた結果を並べる。

interface SilenceCase { name: string; change: string; codes: string[]; run: Step; stopped: boolean }

function silenceCases(warn: Step, run: Step[], hidden: Step[], fixed: Step[]): SilenceCase[] {
  const codes = (out: string) => diagnostics(out).map((item) => item.code);
  const stopped = (step: Step) => step.out.startsWith('Unhandled exception.');
  const entry = (name: string, change: string, found: string[], step: Step) => ({ name, change, codes: found, run: step, stopped: stopped(step) });
  if (fixed[2]!.out.trim() !== '0') throw new Error('silence の図には、警告が 0 個になった記録が必要です');
  return [
    entry('そのまま', '何も変えない', codes(warn.out), run[1]!),
    entry('知らせを消す', hidden[1]!.cmd.match(/'(.*)'/)?.[1] ?? '', codes(hidden[3]!.out), hidden[4]!),
    entry('コードを直す', 'null の道を書き、使わない変数を消す', [], fixed[3]!),
  ];
}

function silenceNotes(cases: SilenceCase[]) {
  const [before, hidden, fixed] = cases;
  const gone = before!.codes.filter((code) => !hidden!.codes.includes(code)).join('、');
  return [
    `そのままのコードです。dotnet build は ${before!.codes.join(' と ')} を知らせ、入力なしで動かすと例外で止まります。`,
    `none にすると、${gone} は出なくなりました。でも、コードは同じなので、入力なしで動かすと同じように止まります。消えたのは知らせだけです。`,
    `line が null のときの道を書き、使わない変数も消すと、知らせは ${fixed!.codes.length} 個になり、入力なしでも「${fixed!.run.out.trim()}」と出して終わります。原因が無くなったので、知らせも消えました。`,
  ];
}

function renderSilence(stage: HTMLElement, step: number, cases: SilenceCase[]) {
  const view = root(stage);
  const list = el('div', 'msv-states');
  cases.forEach((item, index) => {
    const card = box(item.name, { sub: item.change, active: index === step, tone: item.stopped ? 'warning' : 'value' });
    if (index <= step) {
      card.append(badge(item.codes.length ? `知らせ: ${item.codes.join('、')}` : '知らせ: なし', item.codes.length ? 'accent' : 'neutral'));
      card.append(badge(item.stopped ? '入力なし → 止まる' : '入力なし → 最後まで動く', item.stopped ? 'warning' : 'value'));
    }
    list.append(card);
  });
  const current = cases[step]!;
  const screen = box('画面', { tone: current.stopped ? 'warning' : 'value' });
  screen.append(lines(current.run.out.split('\n')[0]!));
  view.append(list, command(current.run), screen);
}

// ---- format ------------------------------------------------------------------------------------------
// dotnet format whitespace が挙げた所と、直した後の行を並べる。

function visible(textValue: string) {
  return textValue.replace(/ /g, '·');
}

interface Change { line: number; before: string; after: string; issues: Diagnostic[] }

function formatChanges(s: Step[]): Change[] {
  const before = s[0]!.out.replace(/\n$/, '').split('\n');
  const after = s[4]!.out.replace(/\n$/, '').split('\n');
  const issues = diagnostics(s[1]!.out);
  const lineNumbers = [...new Set(issues.map((item) => item.line))];
  return lineNumbers.map((line) => ({
    line, before: before[line - 1] ?? '', after: after[line - 1] ?? '', issues: issues.filter((item) => item.line === line),
  }));
}

function diffSpans(a: string, b: string) {
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let end = 0;
  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
  return { start, aEnd: a.length - end, bEnd: b.length - end };
}

function markedLine(value: string, from: number, to: number, attribute: 'removed' | 'inserted') {
  const node = el('div', 'msv-chars');
  const line = el('span', 'msv-line');
  line.append(document.createTextNode(visible(value.slice(0, from))));
  if (to > from) {
    const mark = el('span', 'msv-ch', visible(value.slice(from, to)));
    mark.dataset[attribute] = '';
    line.append(mark);
  }
  line.append(document.createTextNode(visible(value.slice(to))));
  node.append(line);
  return node;
}

function formatNotes(s: Step[]) {
  const changes = formatChanges(s);
  const describe = (change: Change) => change.issues.map((item) => item.message.replace(/^空白の書式設定を修正します。\s*/, '')).join('、');
  return [
    `「${s[1]!.cmd}」は、ファイルを書き換えずに、直す所を挙げるだけです。${diagnostics(s[1]!.out).length} か所が挙がり、終了コードは ${s[2]!.out.trim()} でした(0 以外は「直す所がある」)。`,
    ...changes.map((change) => `${change.line} 行目: 「${describe(change)}」。左が前、右が dotnet format whitespace --folder で直した後です(· は空白)。`),
    `直した後にもう一度確かめると、何も挙がらず、&& の後ろの「${s[5]!.out.trim()}」が出ました。.editorconfig の indent_size = 4 などが、そろえ方の決まりです。`,
  ];
}

function renderFormat(stage: HTMLElement, step: number, s: Step[]) {
  const view = root(stage);
  const changes = formatChanges(s);
  if (step === 0) {
    view.append(command(s[1]!));
    const list = box('挙がった所', { tone: 'warning', active: true });
    list.append(lines(diagnostics(s[1]!.out).map((item) => `${item.line} 行目 ${item.column} 文字目`).join('\n')));
    const file = box('sum.cs(直す前)');
    file.append(codeView(s[0]!.out, { marks: diagnostics(s[1]!.out).map((item) => ({ line: item.line, from: item.column - 1, to: item.column, tone: 'error' as const })) }));
    const row = el('div', 'msv-row');
    row.append(file, list);
    view.append(row);
    return;
  }
  if (step <= changes.length) {
    const change = changes[step - 1]!;
    const span = diffSpans(change.before, change.after);
    const row = el('div', 'msv-row');
    const before = box(`${change.line} 行目(前)`, { tone: 'warning' });
    before.append(markedLine(change.before, span.start, span.aEnd, 'removed'));
    const after = box(`${change.line} 行目(後)`, { tone: 'value', active: true });
    after.append(markedLine(change.after, span.start, span.bEnd, 'inserted'));
    row.append(before, after);
    view.append(row);
    const said = box('dotnet format の知らせ');
    said.append(lines(change.issues.map((item) => `(${item.line},${item.column}) ${item.message}`).join('\n')));
    view.append(said);
    return;
  }
  const row = el('div', 'msv-row');
  const file = box('sum.cs(直した後)', { tone: 'value', active: true });
  file.append(codeView(s[4]!.out));
  row.append(file);
  view.append(row, arrow('↓ もう一度確かめる'), command(s[5]!));
  const screen = box('画面', { tone: 'value' });
  screen.append(lines(s[5]!.out));
  view.append(screen);
}

// ---- module ------------------------------------------------------------------------------------------

export default {
  title: '開発環境とツールの図',
  summary: 'エディターと言語サーバーのやり取り、.editorconfig で知らせの重さを変えたときのビルドの結果、知らせを消すのとコードを直すのの違い、フォーマッターが空白をそろえる前と後を、記録した本物の出力で段階ごとに確かめます。',
  mount(host, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'lsp';
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    switch (kind) {
      case 'lsp': {
        const source = text(props.source, kind);
        const build = need(props.steps as Step[] | undefined, 1, kind)[0]!;
        const run = need(props.run as Step[] | undefined, 2, kind);
        const found = diagnostics(build.out);
        if (found.length < 2) throw new Error('lsp の図には 2 つ以上の知らせが必要です');
        notes = () => lspNotes(found, run);
        render = (stage, step) => renderLsp(stage, step, source, found, build, run);
        break;
      }
      case 'severity': {
        const warn = need(props.steps as Step[] | undefined, 1, kind)[0]!;
        const strict = need(props.strict as Step[] | undefined, 5, kind);
        notes = () => severityNotes(warn, strict);
        render = (stage, step) => renderSeverity(stage, step, warn, strict);
        break;
      }
      case 'silence': {
        const cases = silenceCases(need(props.steps as Step[] | undefined, 1, kind)[0]!, need(props.run as Step[] | undefined, 2, kind),
          need(props.hidden as Step[] | undefined, 5, kind), need(props.fixed as Step[] | undefined, 4, kind));
        notes = () => silenceNotes(cases);
        render = (stage, step) => renderSilence(stage, step, cases);
        break;
      }
      case 'format': {
        const data = need(props.steps as Step[] | undefined, 6, kind);
        notes = () => formatNotes(data);
        render = (stage, step) => renderFormat(stage, step, data);
        break;
      }
    }
    const description = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    return mountPlayer(host, ctx, { title: titles[kind], summary: description, steps: notes, render: (stage, step) => render(stage, step) });
  },
} satisfies VizModule;
