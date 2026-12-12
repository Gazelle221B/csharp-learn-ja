// Missing Semester 第10回(コードの品質)の図です。
// テストの結果・通らなかった行・確認の順番は、sessions.json に記録した本物の dotnet と git の出力から読みます。
// コードは例のフォルダ(workspace)のファイルを、ページが props で渡します。
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { type Step, type Tally, arrow, badge, box, codeView, command, el, lines, need, root, tally, text } from './tools-lib';
import './practice-viz.css';

const kinds = ['red-green', 'coverage', 'checks'] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  'red-green': 'テストが落ちて(赤)、直して通る(緑)まで',
  coverage: 'テストが一度も通らなかった行を見つける',
  checks: '確かめる順番と、止まる所',
};

function tallyView(result: Tally) {
  const row = el('div', 'msv-chips');
  const passed = badge(`合格 ${result.passed}`, 'value');
  const failed = badge(`失敗 ${result.failed}`, result.failed ? 'warning' : 'neutral');
  row.append(badge(result.ok ? '緑(全部通った)' : '赤(落ちたテストがある)', result.ok ? 'value' : 'warning'), passed, failed);
  return row;
}

const lineOf = (source: string, pattern: RegExp) => source.split('\n').findIndex((line) => pattern.test(line)) + 1;

// ---- red-green ---------------------------------------------------------------------------------------

interface RedGreenData {
  red: Step; green: Step; redTally: Tally; greenTally: Tally;
  failedTest: string; expected: string; actual: string; testLine: number;
  source: string; fixed: string; test: string; codeLine: number;
}

function readRedGreen(props: Record<string, unknown>, runs: Step[]): RedGreenData {
  const red = runs.find((run) => /^dotnet test/.test(run.cmd) && run.status !== 0);
  const green = runs.find((run) => /^dotnet test/.test(run.cmd) && run.status === 0);
  const source = text(props.source, 'red-green');
  const fixed = text(props.fixed, 'red-green');
  const test = text(props.test, 'red-green');
  const redTally = red && tally(red.out);
  const greenTally = green && tally(green.out);
  if (!red || !green || !redTally || !greenTally) throw new Error('red-green の図には、落ちた dotnet test と通った dotnet test の記録が必要です');
  const failedTest = red.out.match(/^\s+失敗 (\S+)/m)?.[1] ?? '';
  const expected = red.out.match(/^Expected: (.+)$/m)?.[1]?.trim() ?? '';
  const actual = red.out.match(/^Actual:\s+(.+)$/m)?.[1]?.trim() ?? '';
  const testLine = Number(red.out.match(/\.cs:line (\d+)/)?.[1] ?? 0);
  const codeLine = lineOf(source, /if \(sum/);
  if (!failedTest || !expected || !actual || !testLine || !codeLine) throw new Error('red-green の図に、落ちたテストの名前・期待した値・実際の値が見つかりません');
  return { red, green, redTally, greenTally, failedTest, expected, actual, testLine, source, fixed, test, codeLine };
}

function redGreenNotes(data: RedGreenData) {
  const method = data.failedTest.split('.').at(-1);
  const before = data.source.split('\n')[data.codeLine - 1]!.trim();
  const after = data.fixed.split('\n')[data.codeLine - 1]!.trim();
  return [
    `テストは「この値を渡したら、この答えになるはず」を書いた小さなプログラムです。${method} は ${data.testLine} 行目で、答えが ${data.expected} になることを Assert.Equal で確かめます。`,
    `dotnet test を動かすと、${data.redTally.total} 個のうち ${data.redTally.failed} 個が落ちました(赤)。期待した値(Expected)は ${data.expected}、実際の値(Actual)は ${data.actual} です。`,
    `原因は Price.cs の ${data.codeLine} 行目「${before}」です。合計がちょうど 5000 のとき、5000 > 5000 は false なので、割引きされませんでした。`,
    `「${after}」に直して、もう一度動かすと、${data.greenTally.total} 個すべてが通りました(緑)。同じテストを、これから何度でも動かせます。`,
  ];
}

function renderRedGreen(stage: HTMLElement, index: number, data: RedGreenData) {
  const view = root(stage);
  if (index === 0) {
    const card = box('Shop.Tests/PriceTests.cs', { sub: 'テスト(確かめる側)', active: true });
    card.append(codeView(data.test, { hit: data.testLine, range: [Math.max(1, data.testLine - 3), data.testLine + 1] }));
    view.append(card);
    return;
  }
  const run = index === 3 ? data.green : data.red;
  view.append(command(run));
  const row = el('div', 'msv-row');
  const result = box('テストの結果', { active: index !== 2, tone: index === 3 ? 'value' : 'warning' });
  result.append(tallyView(index === 3 ? data.greenTally : data.redTally));
  if (index !== 3) result.append(lines(`Expected: ${data.expected}\nActual:   ${data.actual}`));
  const code = box('Shop/Price.cs', { sub: index === 3 ? '直した後' : '確かめられる側', active: index >= 2 });
  code.append(codeView(index === 3 ? data.fixed : data.source, { hit: data.codeLine, range: [data.codeLine - 1, data.codeLine + 3] }));
  row.append(result, code);
  view.append(row);
}

// ---- coverage ----------------------------------------------------------------------------------------

interface CoverageRun { test: Step; tally: Tally; covered: number; valid: number; missed: number[] }
interface CoverageData { source: string; before: CoverageRun; after: CoverageRun }

function readCoverageRun(runs: Step[]): CoverageRun {
  const test = runs.find((run) => /--collect/.test(run.cmd));
  const rate = runs.find((run) => /lines-covered/.test(run.cmd));
  const miss = runs.find((run) => /hits="0"/.test(run.cmd));
  const result = test && tally(test.out);
  const counts = rate?.out.match(/lines-covered="(\d+)" lines-valid="(\d+)"/);
  if (!test || !result || !counts || !miss) throw new Error('coverage の図には、--collect 付きの dotnet test と、2 つの grep の記録が必要です');
  const missed = [...miss.out.matchAll(/number="(\d+)" hits="0"/g)].map((match) => Number(match[1]));
  return { test, tally: result, covered: Number(counts[1]), valid: Number(counts[2]), missed };
}

function readCoverage(props: Record<string, unknown>, runs: Step[]): CoverageData {
  const split = runs.findIndex((run, position) => position > 0 && /--collect/.test(run.cmd));
  if (split < 0) throw new Error('coverage の図には、テストを足す前と後の 2 回分の記録が必要です');
  return { source: text(props.source, 'coverage'), before: readCoverageRun(runs.slice(0, split)), after: readCoverageRun(runs.slice(split)) };
}

function coverageNotes(data: CoverageData) {
  const { before, after } = data;
  const missed = before.missed.join('・');
  return [
    `--collect:"XPlat Code Coverage" を付けると、テストの間にどの行が動いたかを数えた記録(coverage.cobertura.xml)ができます。テストは ${before.tally.passed} 個すべて通りました。`,
    `数えた ${before.valid} 行のうち、動いたのは ${before.covered} 行です。hits="0"(一度も動かなかった)の行は ${missed} 行目でした。負の値段のときの行です。どのテストも、負の値段を渡していません。`,
    `負の値段を渡すテストを足して数え直すと、${after.valid} 行のうち ${after.covered} 行が動き、hits="0" の行は${after.missed.length ? ` ${after.missed.join('・')} 行目が残りました` : '無くなりました'}。行が全部動いても、答えまで確かめたかは別の話です。数は「まだテストしていない所」を探す道具です。`,
  ];
}

function coverageBar(run: CoverageRun, active: boolean) {
  const bar = el('div', 'msv-bar');
  if (active) bar.dataset.active = '';
  bar.append(el('span', '', `動いた行 ${run.covered} / ${run.valid}`));
  const track = el('div', 'msv-bar-track');
  const fill = el('div', 'msv-bar-fill');
  fill.style.inlineSize = `${(run.covered / Math.max(run.valid, 1)) * 100}%`;
  track.append(fill);
  bar.append(track);
  return bar;
}

function renderCoverage(stage: HTMLElement, index: number, data: CoverageData) {
  const view = root(stage);
  const run = index === 2 ? data.after : data.before;
  view.append(command(run.test));
  const row = el('div', 'msv-row');
  const summary = box('数えた結果', { active: true, tone: run.missed.length ? 'warning' : 'value' });
  summary.append(tallyView(run.tally), coverageBar(run, true));
  if (index >= 1) {
    const chips = el('div', 'msv-chips');
    if (run.missed.length) run.missed.forEach((line) => chips.append(badge(`${line} 行目: 一度も動かない`, 'warning')));
    else chips.append(badge('一度も動かない行は無し', 'value'));
    summary.append(chips);
  }
  const code = box('Shop/Price.cs', { sub: index === 2 ? 'NegativeTests を足した後' : '負の値段の所', active: index >= 1 });
  const first = Math.min(...data.before.missed, 12) - 2;
  const list = codeView(data.source, { range: [first, first + 7] });
  if (index >= 1) {
    [...list.children].forEach((item, position) => {
      const number = first + position;
      if (run.missed.includes(number)) (item as HTMLElement).dataset.miss = '';
      else if (data.before.missed.includes(number)) (item as HTMLElement).dataset.covered = '';
    });
  }
  code.append(list);
  row.append(summary, code);
  view.append(row);
}

// ---- checks ------------------------------------------------------------------------------------------

interface CheckStage { label: string; command: string }
type Outcome = 'pass' | 'fail' | 'skip';
interface CheckRun { run: Step; outcomes: Outcome[]; detail: string; hook: boolean }
interface ChecksData { stages: CheckStage[]; runs: CheckRun[]; matrix: string[]; triggers: string[] }

function readStages(script: string): CheckStage[] {
  const all = script.split('\n');
  const stages: CheckStage[] = [];
  all.forEach((line, index) => {
    const label = line.match(/^echo "(\d+\/\d+ [^"]+)"/)?.[1];
    const next = all[index + 1]?.replace(/ &&$/, '').trim();
    if (label && next) stages.push({ label, command: next });
  });
  return stages;
}

function readCheckRun(run: Step, stages: CheckStage[]): CheckRun {
  const outcomes: Outcome[] = [];
  let detail = '';
  stages.forEach((stage, index) => {
    const started = run.out.includes(stage.label);
    if (!started) { outcomes.push('skip'); return; }
    const nextStarted = stages[index + 1] ? run.out.includes(stages[index + 1]!.label) : false;
    if (index < stages.length - 1) {
      outcomes.push(nextStarted ? 'pass' : 'fail');
      if (!nextStarted) detail = run.out.split('\n').find((line) => /error /.test(line))?.replace(/^.*?\/([^/]+\(\d+,\d+\))/, '$1').replace(/ \[[^\]]*\]$/, '') ?? '';
      return;
    }
    const result = tally(run.out);
    outcomes.push(result?.ok ? 'pass' : 'fail');
    if (result && !result.ok) detail = run.out.match(/^\s+失敗 (\S+)/m)?.[1]?.split('.').slice(-1)[0] ?? '';
  });
  return { run, outcomes, detail, hook: /^git commit/.test(run.cmd) };
}

function readChecks(props: Record<string, unknown>, runs: Step[]): ChecksData {
  const script = text(props.script, 'checks');
  const workflow = text(props.workflow, 'checks');
  const stages = readStages(script);
  if (stages.length < 2) throw new Error('checks の図には、check.sh の echo "1/2 …" の行と、その下のコマンドが必要です');
  const matrix = workflow.match(/os: \[([^\]]+)\]/)?.[1]?.split(',').map((item) => item.trim()) ?? [];
  const triggers = ['push', 'pull_request', 'schedule'].filter((name) => new RegExp(`^  ${name}:`, 'm').test(workflow));
  return { stages, runs: runs.map((run) => readCheckRun(run, stages)), matrix, triggers };
}

const outcomeText: Record<Outcome, string> = { pass: '通った', fail: '失敗', skip: '動かない(前で止まった)' };

function checksNotes(data: ChecksData) {
  const [first, second] = data.stages;
  const notes = data.runs.map((check) => {
    const where = check.hook ? 'git commit の直前に、フック(pre-commit)が check.sh を動かしました' : 'bash check.sh を動かしました';
    const states = data.stages.map((stage, index) => `${stage.label.split(' ')[0]} は${outcomeText[check.outcomes[index]!]}`).join('、');
    const extra = check.outcomes.includes('fail')
      ? (check.hook ? `check.sh が 0 以外で終わったので、Git は commit をやめました(終了コード ${check.run.status})。` : `終了コードは ${check.run.status} です。`)
      : '全部通ったので、終了コードは 0 です。';
    return `${where}。${states}。${check.detail ? `止まった理由: ${check.detail}。` : ''}${extra}`;
  });
  notes.unshift(`check.sh は、${first!.label.replace(/^\d+\/\d+ /, '')}(${first!.command})と、${second!.label.replace(/^\d+\/\d+ /, '')}(${second!.command})を && でつないでいます。早く終わる確認を先に置き、失敗したら、そこで止まります。`);
  notes.push(`CI(quality.yml)も同じ check.sh を動かします。動くのは ${data.triggers.join('・')} のとき、場所は ${data.matrix.join(' と ')} です。手元のフックを飛ばした変更も、ここで見つかります。`);
  return notes;
}

function renderChecks(stage: HTMLElement, index: number, data: ChecksData) {
  const view = root(stage);
  if (index === 0 || index > data.runs.length) {
    const flow = el('div', 'msv-row');
    data.stages.forEach((item) => {
      const card = box(item.label, { active: true });
      card.append(lines(item.command));
      flow.append(card);
    });
    view.append(flow);
    if (index > data.runs.length) {
      const places = el('div', 'msv-row');
      const hook = box('commit の前(フック)', { sub: '自分のパソコンで、記録する直前' });
      const ci = box('push の後(CI)', { sub: `${data.triggers.join('・')} のとき`, active: true, tone: 'value' });
      const chips = el('div', 'msv-chips');
      data.matrix.forEach((os) => chips.append(badge(os, 'accent')));
      ci.append(chips);
      places.append(hook, ci);
      view.append(arrow('↓ 同じ check.sh を動かす場所'), places);
    }
    return;
  }
  const check = data.runs[index - 1]!;
  view.append(command(check.run));
  const row = el('div', 'msv-row');
  data.stages.forEach((item, position) => {
    const outcome = check.outcomes[position]!;
    const card = box(item.label, { active: outcome === 'fail', tone: outcome === 'pass' ? 'value' : outcome === 'fail' ? 'warning' : 'muted' });
    card.append(badge(outcomeText[outcome], outcome === 'pass' ? 'value' : outcome === 'fail' ? 'warning' : 'neutral'));
    if (outcome === 'fail' && check.detail) card.append(lines(check.detail));
    row.append(card);
  });
  view.append(row);
  if (check.hook) view.append(badge(check.outcomes.includes('fail') ? 'commit は作られなかった' : 'commit ができた', check.outcomes.includes('fail') ? 'warning' : 'value'));
}

// ---- module ------------------------------------------------------------------------------------------

export default {
  title: 'コードの品質の図',
  summary: 'テストが落ちてから直して通るまで、テストで一度も動かなかった行、確かめる順番と止まる所を、記録した本物の dotnet と git の出力で段階ごとに確かめます。',
  mount(host, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'red-green';
    const runs = need(props.steps as Step[] | undefined, kind === 'checks' ? 1 : 2, kind);
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    switch (kind) {
      case 'red-green': {
        const data = readRedGreen(props, runs);
        notes = () => redGreenNotes(data);
        render = (stage, step) => renderRedGreen(stage, step, data);
        break;
      }
      case 'coverage': {
        const data = readCoverage(props, runs);
        notes = () => coverageNotes(data);
        render = (stage, step) => renderCoverage(stage, step, data);
        break;
      }
      case 'checks': {
        const data = readChecks(props, runs);
        notes = () => checksNotes(data);
        render = (stage, step) => renderChecks(stage, step, data);
        break;
      }
    }
    const description = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    return mountPlayer(host, ctx, { title: titles[kind], summary: description, steps: notes, render: (stage, step) => render(stage, step) });
  },
} satisfies VizModule;
