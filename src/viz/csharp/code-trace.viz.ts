import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';

const title = 'コードを1段階ずつ追う';
const summary = '処理が進む順にコードを追い、変数の値がどう変わり、何が画面に表示されるかを見ます。';
interface TraceStep {
  line: number;
  vars: Record<string, unknown>;
  out?: string;
  note?: string;
}
const exampleCode = 'int sum = 0;\nfor (int i = 1; i <= 3; i++)\n{\n    sum += i;\n}\nConsole.WriteLine(sum);';
const exampleSteps: TraceStep[] = [
  { line: 1, vars: { sum: 0 }, note: '合計を入れる変数 sum を用意し、0 で始めます。まだ数は足していません。' },
  { line: 2, vars: { sum: 0, i: 1 }, note: 'i を 1 で始め、i <= 3 を確かめます。条件は true なので、for の { } の中へ進みます。' },
  { line: 4, vars: { sum: 1, i: 1 }, note: 'sum に i の値 1 を足します。sum += i は sum = sum + i と同じ意味で、合計は 1 になります。' },
  { line: 2, vars: { sum: 1, i: 2 }, note: 'i++ で i を 2 に増やし、条件を再び確かめます。2 <= 3 は true なので、もう一度 { } の中を実行します。' },
  { line: 4, vars: { sum: 3, i: 2 }, note: '現在の sum は 1、i は 2 です。2 を足すと、合計は 3 になります。' },
  { line: 2, vars: { sum: 3, i: 3 }, note: 'i を 3 に増やします。3 <= 3 も true なので、最後の加算へ進みます。' },
  { line: 4, vars: { sum: 6, i: 3 }, note: 'sum に 3 を足して、合計は 6 になりました。繰り返すたびに、前の合計が次の計算へ引き継がれます。' },
  { line: 2, vars: { sum: 6, i: 4 }, note: 'i を 4 に増やすと、4 <= 3 は false になります。繰り返しを終えて、for の { } の次に進みます。' },
  { line: 6, vars: { sum: 6 }, out: '6\n', note: '合計 6 を表示します。for の中で宣言した i は、その外側からは使えません。' },
];

function printable(value: unknown): string {
  if (typeof value === 'string') return value;
  try { return JSON.stringify(value) ?? String(value); }
  catch { return String(value); }
}

function readSteps(value: unknown): TraceStep[] {
  if (!Array.isArray(value)) return [];
  return value.filter((step): step is Record<string, unknown> => typeof step === 'object' && step !== null)
    .map(step => ({
      line: typeof step.line === 'number' && Number.isInteger(step.line) ? step.line : 0,
      vars: typeof step.vars === 'object' && step.vars !== null && !Array.isArray(step.vars) ? step.vars as Record<string, unknown> : {},
      ...(step.out !== undefined ? { out: printable(step.out) } : {}),
      ...(typeof step.note === 'string' ? { note: step.note } : {}),
    }));
}

export default {
  title, summary,
  mount(el, ctx, props = {}) {
    const customCode = typeof props.code === 'string';
    const code = customCode ? props.code as string : props.src === undefined ? exampleCode : '';
    const suppliedSteps = readSteps(props.steps);
    const steps = suppliedSteps.length > 0 ? suppliedSteps : customCode || props.src !== undefined
      ? [{ line: 1, vars: {}, note: 'このコードを追うための手順がありません。手順（steps）を指定すると、実行する行や変数の値を段階ごとに表示できます。' }]
      : exampleSteps;
    return mountPlayer(el, ctx, {
      title: typeof props.title === 'string' ? props.title : title,
      summary: typeof props.summary === 'string' ? props.summary : summary,
      steps: () => steps.map((step, index) => step.note || '段階 ' + (index + 1) + '。' + step.line + ' 行目を確認し、変数表と出力欄を見比べてください。'),
      render(stage, index) {
        const step = steps[index]!;
        const heading = document.createElement('h4');
        heading.textContent = '実行中の行 ' + step.line;
        const source = document.createElement('pre');
        source.setAttribute('aria-label', '行番号付きの C# コード');
        source.style.cssText = 'overflow-x:auto;max-width:100%;font-size:14px;line-height:1.8;padding:12px;background:var(--viz-surface);border:1px solid var(--viz-neutral);border-radius:8px;';
        if (props.wrap === true) {
          source.style.whiteSpace = 'pre-wrap';
          source.style.overflowWrap = 'anywhere';
        }
        const lines = code.replace(/\r\n?/g, '\n').split('\n');
        lines.forEach((line, i) => {
          const row = document.createElement('span');
          row.style.cssText = 'display:block;min-width:max-content;padding:2px 6px;';
          if (props.wrap === true) row.style.minWidth = '0';
          if (i + 1 === step.line) {
            row.style.borderLeft = '4px solid var(--viz-accent)';
            row.style.background = 'var(--viz-accent-bg, var(--viz-surface))';
            row.style.fontWeight = '700';
            row.setAttribute('aria-current', 'step');
          }
          row.textContent = (i + 1 === step.line ? '▶ ' : '  ') + String(i + 1).padStart(2, ' ') + '  ' + line;
          source.append(row);
        });
        stage.append(heading, source);
        if (!code) {
          const missing = document.createElement('p');
          missing.textContent = '表示するコードがありません。図解の src でファイルを指定するか、code にコードを書いてください。';
          stage.append(missing);
        } else if (step.line < 1 || step.line > lines.length) {
          const invalid = document.createElement('p');
          invalid.textContent = 'この段階の行番号はコードの範囲外です。steps の line を確認してください。';
          stage.append(invalid);
        }
        const table = document.createElement('table');
        table.style.cssText = 'width:100%;table-layout:fixed;font-size:14px;';
        const caption = document.createElement('caption');
        caption.textContent = 'この段階の変数';
        const head = document.createElement('thead');
        const headRow = document.createElement('tr');
        for (const text of ['名前', '値']) {
          const th = document.createElement('th');
          th.scope = 'col';
          th.textContent = text;
          headRow.append(th);
        }
        head.append(headRow);
        const body = document.createElement('tbody');
        const entries = Object.entries(step.vars);
        for (const [name, value] of entries.length ? entries : [['—', '変数はまだありません']]) {
          const row = document.createElement('tr');
          for (const text of [name, printable(value)]) {
            const td = document.createElement('td');
            td.style.cssText = 'overflow-wrap:anywhere;white-space:pre-wrap;padding:8px;border-bottom:1px solid var(--viz-neutral);';
            td.textContent = text;
            row.append(td);
          }
          body.append(row);
        }
        table.append(caption, head, body);
        const outputTitle = document.createElement('h4');
        outputTitle.textContent = 'ここまでの出力';
        const output = document.createElement('pre');
        output.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px;padding:12px;border:1px solid var(--viz-neutral);border-radius:8px;';
        const emitted = steps.slice(0, index + 1).flatMap(item => item.out === undefined ? [] : [item.out]);
        output.textContent = emitted.length ? emitted.join('') : '（まだ出力はありません）';
        stage.append(table, outputTitle, output);
      },
    });
  },
} satisfies VizModule;
