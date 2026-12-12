// Missing Semester 第12回(コードの外側)の図です。
// コミットの説明・行ごとの記録・小さくした再現の出力は、sessions.json に記録した本物の git と dotnet の出力から読みます。
// Issue とレビューの文は、例のフォルダに置いた例のファイル(このサイトで書いたもの)から読みます。
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { type Step, arrow, badge, box, command, el, lines, need, root, text } from './tools-lib';
import './practice-viz.css';

const kinds = ['messages', 'issue-flow', 'review-comments'] as const;
type Kind = (typeof kinds)[number];

const titles: Record<Kind, string> = {
  messages: '「何を」だけの説明と、「なぜ」まで書いた説明',
  'issue-flow': '気付いてから、取り込まれるまで',
  'review-comments': '同じことを伝える、2 つの書き方',
};

// ---- messages ----------------------------------------------------------------------------------------

const questions = [
  { label: '問題:', ask: '何に困っていたか' },
  { label: '直し方:', ask: 'どう直したか' },
  { label: 'ほかの案:', ask: 'ほかに考えた案' },
  { label: '影響:', ask: '何が変わるか' },
];

interface Blame { hash: string; line: number; code: string }
interface Commit { hash: string; subject: string; body: string }
interface MessagesData { log: Step; commits: Commit[]; vague: Step; vagueSubject: string; vagueChange: string; why: Step; whySubject: string; whyBody: string; blame: Step; blames: Blame[] }

function messageOf(out: string) {
  const body = out.split('\n\n').slice(1).join('\n\n').split('\ndiff --git')[0] ?? '';
  return body.split('\n').map((line) => line.replace(/^ {4}/, '')).join('\n').trim();
}

function readMessages(runs: Step[]): MessagesData {
  const log = runs.find((run) => run.cmd === 'git log --oneline');
  const vague = runs.find((run) => /^git show /.test(run.cmd));
  const why = runs.find((run) => run.cmd === 'git log -1');
  const blame = runs.find((run) => /^git blame/.test(run.cmd));
  if (!log || !vague || !why || !blame) throw new Error('messages の図には、git log・git show・git log -1・git blame の記録が必要です');
  const commits = [...log.out.matchAll(/^([0-9a-f]{7}) (.+)$/gm)].map((match) => ({ hash: match[1]!, subject: match[2]!, body: '' }));
  const vagueText = messageOf(vague.out);
  const whyText = messageOf(why.out);
  const blames = [...blame.out.matchAll(/^\^?([0-9a-f]{7,8}) \(.*? (\d+)\) (.*)$/gm)].map((match) => ({ hash: match[1]!.slice(0, 7), line: Number(match[2]), code: match[3]!.trim() }));
  const vagueChange = vague.out.split('\n').filter((line) => /^[+-](?![+-])/.test(line)).join('\n');
  if (commits.length < 2 || !blames.length || !vagueChange) throw new Error('messages の図に、コミットの一覧か行ごとの記録が見つかりません');
  return {
    log, commits, vague, why, blame, blames, vagueChange,
    vagueSubject: vagueText.split('\n')[0] ?? '', whySubject: whyText.split('\n')[0] ?? '',
    whyBody: whyText.split('\n').slice(1).join('\n').trim(),
  };
}

function answered(body: string) {
  return questions.map((question) => ({ ...question, ok: body.split('\n').some((line) => line.startsWith(question.label)) }));
}

function messagesNotes(data: MessagesData) {
  const whyAnswers = answered(data.whyBody).filter(({ ok }) => ok).length;
  const subjectOf = (hash: string) => data.commits.find((commit) => commit.hash === hash)?.subject ?? '';
  const lines = data.blames.map((item) => `${item.line} 行目は「${subjectOf(item.hash)}」`).join('、');
  return [
    `git log --oneline には、${data.commits.length} つのコミットが 1 行ずつ並びます。1 行目の説明だけで、何をした記録かが分かるようにします。`,
    `「${data.vagueSubject}」のコミットは、説明が 1 行だけです。差分を見れば何を変えたかは分かりますが、何に困って、なぜそう直したかは、どこにも残っていません。`,
    `「${data.whySubject}」のコミットは、1 行目のあとに空の行を置き、本文に「問題・直し方・ほかの案・影響」を書きました。4 つの問いのうち ${whyAnswers} つに答えています。`,
    `git blame は、行ごとに最後に変えたコミットを出します。${lines}でした。半年後に「なぜこの式?」と思った人は、ここから説明にたどり着きます。`,
  ];
}

function renderMessages(stage: HTMLElement, index: number, data: MessagesData) {
  const view = root(stage);
  if (index === 0) {
    view.append(command(data.log), lines(data.log.out));
    return;
  }
  if (index === 3) {
    view.append(command(data.blame));
    const list = el('div', 'msv-row');
    data.blames.forEach((item) => {
      const commit = data.commits.find((candidate) => candidate.hash === item.hash);
      const card = box(`${item.line} 行目`, { sub: commit?.subject ?? item.hash, active: commit?.subject === data.whySubject, tone: commit?.subject === data.vagueSubject ? 'warning' : undefined });
      card.append(lines(item.code));
      list.append(card);
    });
    view.append(list);
    return;
  }
  const row = el('div', 'msv-row');
  const vague = box(`「${data.vagueSubject}」`, { sub: '1 行だけの説明', active: index === 1, tone: 'warning' });
  vague.append(lines(data.vagueChange));
  const why = box(`「${data.whySubject}」`, { sub: '本文まで書いた説明', active: index === 2, tone: 'value' });
  if (index === 2) why.append(lines(data.whyBody));
  row.append(vague, why);
  view.append(row);
  const checks = el('div', 'msv-chips');
  answered(index === 1 ? '' : data.whyBody).forEach(({ ask, ok }) => checks.append(badge(`${ok ? '○' : '×'} ${ask}`, ok ? 'value' : 'warning')));
  view.append(el('div', 'msv-sub', index === 1 ? '「直した」が答えている問い' : '本文が答えている問い'), checks);
}

// ---- issue-flow --------------------------------------------------------------------------------------

interface FlowData { report: Step; minimal: Step; version: Step; away: Step; sections: string[]; title: string; expected: string }

function readFlow(props: Record<string, unknown>, runs: Step[]): FlowData {
  const issue = text(props.issue, 'issue-flow');
  const report = runs.find((run) => /average\.cs$/.test(run.cmd));
  const minimal = runs.find((run) => /min\.cs$/.test(run.cmd));
  const version = runs.find((run) => run.cmd === 'dotnet --version');
  const away = runs.find((run) => /away\.cs$/.test(run.cmd));
  const sections = [...issue.matchAll(/^## (.+)$/gm)].map((match) => match[1]!);
  const title = issue.match(/^# (.+)$/m)?.[1] ?? '';
  const expected = issue.match(/## 期待したこと\n\n(.+)/)?.[1] ?? '';
  if (!report || !minimal || !version || !away || sections.length < 4 || !title) throw new Error('issue-flow の図には、Issue の例と、average.cs・min.cs・dotnet --version・away.cs の記録が必要です');
  return { report, minimal, version, away, sections, title, expected };
}

const flowSteps = ['気付く', '小さくする', 'Issue に書く', '直す', 'PR とレビュー'];

function flowNotes(data: FlowData) {
  const result = data.report.out.trim().split('\n').at(-1);
  const [first, second] = data.minimal.out.trim().split('\n');
  const [third, fourth] = data.away.out.trim().split('\n');
  return [
    `average.cs を動かすと「${result}」と出ました。2 点と 3 点の平均 2.5 を丸めたら 3 になるはず、と思った人がいます。`,
    `関係ない所(名前・合計・繰り返し)を全部外して、2 行だけの min.cs にしました。2.5 は ${first}、3.5 は ${second} になります。どちらも近い偶数へ丸めています。小さくすると、原因が見えやすくなります。`,
    `Issue には「${data.sections.join('・')}」を書きます。環境の版は dotnet --version の出力(この記録では ${data.version.out.trim()}、版は手元で変わります)を写します。読む人が同じことを起こせるかが、いちばん大事です。`,
    `Math.Round は、もともと 0.5 を偶数の側へ丸めます(説明書に書いてある決まりです)。MidpointRounding.AwayFromZero を渡すと ${third} と ${fourth} になりました。直す先は、ライブラリではなく average.cs のほうでした。`,
    '直したら、枝を作って commit し、プルリクエスト(取り込みのお願い、PR)を出します。PR には Issue の番号と、なぜこう直したかを書きます。レビューを受けて直し、通ったら取り込まれます(この段は GitHub の画面で行い、このページでは動かしていません)。',
  ];
}

function renderFlow(stage: HTMLElement, index: number, data: FlowData) {
  const view = root(stage);
  const row = el('div', 'msv-row');
  flowSteps.forEach((label, at) => row.append(box(label, { active: at === index, tone: at < index ? 'value' : undefined })));
  view.append(row);
  if (index === 0) view.append(command(data.report), lines(data.report.out));
  if (index === 1) view.append(command(data.minimal), lines(data.minimal.out));
  if (index === 2) {
    const card = box(data.title, { sub: 'Issue の例(issue.md)', active: true });
    const chips = el('div', 'msv-chips');
    data.sections.forEach((section) => chips.append(badge(section, 'accent')));
    card.append(chips, command(data.version), lines(data.version.out));
    view.append(card);
  }
  if (index === 3) view.append(command(data.away), lines(data.away.out));
  if (index === 4) {
    const card = box('PR に書くこと', { active: true, tone: 'value' });
    card.append(lines('どの Issue を直すか\nなぜこう直したか\nどう確かめたか'));
    view.append(card, arrow('↓ レビュー → 直す → 取り込む'), badge('GitHub の画面で行う段(このページでは動かしていない)', 'neutral'));
  }
}

// ---- review-comments ---------------------------------------------------------------------------------

interface Pair { rule: string; bad: string; good: string }

function readPairs(props: Record<string, unknown>): Pair[] {
  const pairs = text(props.comments, 'review-comments').split('\n')
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => {
      const [rule, bad, good] = line.split('|');
      return { rule: rule ?? '', bad: bad ?? '', good: good ?? '' };
    });
  if (pairs.length < 3 || pairs.some(({ rule, bad, good }) => !rule || !bad || !good)) throw new Error('review-comments の図には、「気を付けること|避けたい書き方|よい書き方」の行が必要です');
  return pairs;
}

function pairNotes(pairs: Pair[]) {
  return pairs.map((pair, index) => `${index + 1}. ${pair.rule}。「${pair.bad}」より「${pair.good}」のほうが、書いた人が次に何をすればよいかが分かり、責められたとも感じにくくなります。`);
}

function renderPair(stage: HTMLElement, index: number, pairs: Pair[]) {
  const view = root(stage);
  const pair = pairs[index]!;
  view.append(el('div', 'msv-head', pair.rule));
  const row = el('div', 'msv-row');
  const bad = box('避けたい書き方', { tone: 'warning' });
  bad.append(lines(pair.bad));
  const good = box('よい書き方', { active: true, tone: 'value' });
  good.append(lines(pair.good));
  row.append(bad, good);
  view.append(row);
  const chips = el('div', 'msv-chips');
  pairs.forEach((item, at) => chips.append(badge(item.rule, at === index ? 'accent' : 'neutral')));
  view.append(chips);
}

// ---- module ------------------------------------------------------------------------------------------

export default {
  title: 'コードの外側の図',
  summary: '1 行だけのコミットの説明となぜまで書いた説明の比べ、気付いてから Issue と PR で取り込まれるまで、レビューの書き方の比べを、記録した本物の git と dotnet の出力と例のファイルで段階ごとに確かめます。',
  mount(host, ctx, props = {}) {
    const kind: Kind = kinds.find((item) => item === props.kind) ?? 'messages';
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    switch (kind) {
      case 'messages': {
        const data = readMessages(need(props.steps as Step[] | undefined, 4, kind));
        notes = () => messagesNotes(data);
        render = (stage, step) => renderMessages(stage, step, data);
        break;
      }
      case 'issue-flow': {
        const data = readFlow(props, need(props.steps as Step[] | undefined, 4, kind));
        notes = () => flowNotes(data);
        render = (stage, step) => renderFlow(stage, step, data);
        break;
      }
      case 'review-comments': {
        const pairs = readPairs(props);
        notes = () => pairNotes(pairs);
        render = (stage, step) => renderPair(stage, step, pairs);
        break;
      }
    }
    const description = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    return mountPlayer(host, ctx, { title: titles[kind], summary: description, steps: notes, render: (stage, step) => render(stage, step) });
  },
} satisfies VizModule;
