// ゲームプログラミングのパターン 第6回(観察者)の図です。
// 数はすべて observer-model.ts で、ページの C# の例(code/game-patterns/06-observer)と同じ手順で求めます。
//   notify  direct.cs(mode: direct)と observer.cs の、竿が知らせを順に届ける様子
//   lapsed  lapsed.cs の、解除を忘れた大会が呼ばれ続ける様子
//   during  during.cs の、通知の中で解除したとき(List と foreach、event)
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, badge, box, chips, el, kindOf, list, root, row } from './gp-lib';
import { caughtLine, duringTrace, lapsedTrace, notifyTrace, twoFish } from './observer-model';

const kinds = ['notify', 'lapsed', 'during'] as const;
type Kind = (typeof kinds)[number];

// ---- notify ------------------------------------------------------------------------------------------

/** 段階の並び: はじめ、1 匹ごとに「釣れた」と、呼ぶ相手 1 人ずつ。 */
function notifySteps(direct: boolean) {
  const { steps } = notifyTrace(!direct);
  const flat: { fish: number; call: number }[] = [];
  steps.forEach((step, fish) => {
    flat.push({ fish, call: -1 });
    step.calls.forEach((_, call) => flat.push({ fish, call }));
  });
  return { steps, flat };
}

function notifyNotes(direct: boolean) {
  const { steps, flat } = notifySteps(direct);
  const intro = direct
    ? '竿 Rod が、図鑑・音・画面の 3 つを直接知っていて、1 つずつ呼びます。後から作った「大会」は、竿に書き足していないので呼ばれません。'
    : '竿 Rod は「釣れたことを聞きたい相手」の一覧だけを持ちます。図鑑・音・画面・大会は、自分で一覧に登録しました。竿は、相手が誰かを知りません。';
  return [intro, ...flat.map(({ fish, call }) => {
    const step = steps[fish]!;
    if (call < 0) return `${caughtLine(step.fish)}。竿は${direct ? '、知っている相手を順に呼びます' : '一覧の上から順に OnCaught を呼びます'}。`;
    const item = step.calls[call]!;
    const said = item.line ? `「${item.line.trim()}」と表示しました。` : item.listener === '大会' ? '何も表示せず、数を 1 増やしました。' : '表示することはありません。';
    const last = call === step.calls.length - 1 ? ' 全員が終わってから、竿の仕事に戻ります。' : '';
    return `${item.listener}の OnCaught: ${said}${last}`;
  }), direct
    ? '終わったとき、大会の記録は 0 匹でした。新しい相手を足すたびに、竿を書き換えないといけません。'
    : `終わったとき、大会の記録は ${notifyTrace(true).contest} 匹です。竿は 1 行も書き換えていません。`];
}

function renderNotify(stage: HTMLElement, index: number, direct: boolean) {
  const view = root(stage);
  const { steps, flat } = notifySteps(direct);
  const at = index >= 1 && index <= flat.length ? flat[index - 1]! : undefined;
  const done = index > flat.length;
  const step = at ? steps[at.fish]! : undefined;
  const rod = box(direct ? '竿 Rod(相手を直接知っている)' : '竿 Rod(一覧だけを持つ)', {
    active: !!at && at.call < 0, tone: 'value',
    sub: step ? caughtLine(step.fish) : done ? 'もう釣らない' : 'まだ釣れていない',
  });
  rod.append(el('div', 'gpv-big', at ? (at.call < 0 ? '知らせる' : '待っている') : '—'));
  const names = steps[0]!.calls.map((call) => call.listener);
  const listeners = box(direct ? '竿が呼ぶ相手' : '一覧 listeners', { active: !!at && at.call >= 0, sub: `${names.length} 人` });
  listeners.append(list(names.map((name, i) => ({
    text: at && at.call >= i && step ? `${name} → ${step.calls[i]!.line?.trim() ?? '(表示なし)'}` : name,
    active: !!at && at.call === i,
  })), '呼ぶ相手'));
  view.append(row(rod, listeners));
  if (direct) {
    const contest = box('大会(後から作った)', { tone: 'muted', sub: '竿に書き足していない' });
    contest.append(el('div', 'gpv-big', '0 匹'));
    view.append(contest);
  }
  view.append(arrow(at ? (at.call < 0 ? '上から順に呼ぶ' : '呼ばれた相手が終わるまで、竿は待つ') : done ? `大会の記録 ${direct ? 0 : notifyTrace(true).contest} 匹` : '釣れたら知らせる'));
  view.append(chips(...twoFish.map((fish, i) => badge(`${fish.name} ${fish.size}cm`, at?.fish === i ? 'accent' : 'neutral'))));
}

// ---- lapsed ------------------------------------------------------------------------------------------

function lapsedNotes() {
  const events = lapsedTrace();
  return [
    '釣り大会は、始まると竿の Caught に登録します(+=)。春の大会は終わるときに解除を忘れ、夏の大会は解除(-=)します。',
    ...events.map((event) => {
      switch (event.kind) {
        case 'subscribe': return `${event.contest}が始まり、竿の一覧に登録しました。一覧は ${event.listeners.join('・')} です。`;
        case 'finish': return `${event.lines[0]!.replace('-- ', '')}。${event.contest === '春の大会' ? 'ここで解除を忘れたので、一覧に残ったままです。' : ''}`;
        case 'unsubscribe': return `${event.contest}を -= で解除しました。一覧に残っているのは ${event.listeners.join('・')} です。`;
        default: return `${caughtLine(event.fish!)}。一覧の全員に届きます: ${event.lines.slice(1).map((line) => line.trim()).join('、')}。`;
      }
    }),
    '春の大会は、終わった後も一覧に残っているので、呼ばれ続け、竿が覚えている限り消えずに残ります。',
  ];
}

function renderLapsed(stage: HTMLElement, index: number) {
  const view = root(stage);
  const events = lapsedTrace();
  const event = index >= 1 && index <= events.length ? events[index - 1] : index > events.length ? events.at(-1) : undefined;
  const finished = new Set(events.slice(0, Math.min(index, events.length)).filter((item) => item.kind === 'finish').map((item) => item.contest!));
  const listeners = event?.listeners ?? [];
  const rod = box('竿の一覧 Caught', { active: event?.kind === 'subscribe' || event?.kind === 'unsubscribe', sub: `${listeners.length} 人` });
  rod.append(listeners.length
    ? list(listeners.map((name) => ({ text: finished.has(name) ? `${name}(終わった)` : name, tone: finished.has(name) ? 'warning' : undefined, active: event?.contest === name })), '竿の一覧')
    : el('div', 'gpv-sub', '(空)'));
  const said = box('画面', { active: event?.kind === 'catch', tone: event?.lines.some((line) => line.includes('もう終わった')) ? 'warning' : undefined, sub: event?.fish ? caughtLine(event.fish) : '—' });
  said.append(event?.lines.length
    ? list(event.lines.map((line) => ({ text: line.trim(), tone: line.includes('もう終わった') ? 'warning' : undefined })), '画面')
    : el('div', 'gpv-sub', '(表示なし)'));
  view.append(row(rod, said));
  view.append(chips(...events.map((item, i) => badge(item.kind === 'catch' ? item.fish!.name : item.kind === 'subscribe' ? `${item.contest} +=` : item.kind === 'unsubscribe' ? `${item.contest} -=` : '終わり', i === index - 1 ? 'accent' : 'neutral'))));
}

// ---- during ------------------------------------------------------------------------------------------

function duringNotes() {
  const [listRun, ...eventRuns] = duringTrace();
  return [
    '「最初の 1 匹の記念品」は、知らせを受けたら、その場で自分を解除します。一覧は 記念品・音 の順です。',
    'List と foreach の竿: 記念品が呼ばれ、Unsubscribe で List から自分を取り除きました。foreach は、回している最中の List が変わったことに気付きます。',
    `List と foreach の竿: foreach が次の相手(音)へ進もうとして、InvalidOperationException で止まりました。${listRun!.lines.length} 行目で終わり、音は鳴りません。`,
    `event の竿: Invoke は、呼び始めた時の一覧(${eventRuns[0]!.calling.join('・')})を最後まで回します。記念品が -= で外れても、音まで呼ばれます。`,
    `event の竿: 次の${eventRuns[1]!.fish.name}では、一覧は ${eventRuns[1]!.calling.join('・')} だけです。-= は次の回から効きました。`,
  ];
}

function renderDuring(stage: HTMLElement, index: number) {
  const view = root(stage);
  const [listRun, ...eventRuns] = duringTrace();
  const useList = index <= 2;
  const run = useList ? listRun! : eventRuns[index - 3]!;
  const calling = box(useList ? 'foreach が回す List' : 'Invoke が回す一覧(呼び始めに写した物)', {
    active: index > 0, tone: useList && index === 2 ? 'warning' : 'value',
    sub: index === 0 ? '記念品・音' : caughtLine(run.fish),
  });
  const shown = index === 0 ? ['記念品', '音'] : useList && index >= 1 ? run.calling : run.calling;
  calling.append(list(shown.map((name) => ({
    text: name,
    active: index > 0 && name === '記念品' && (useList ? index === 1 : true),
    tone: useList && index >= 1 && name === '記念品' ? 'muted' : useList && index === 2 && name === '音' ? 'warning' : undefined,
  })), '回している一覧'));
  const after = box('竿が持っている一覧', { sub: index === 0 ? '記念品・音' : '記念品が自分を外した後' });
  after.append(list((index === 0 ? ['記念品', '音'] : run.after).map((name) => ({ text: name })), '竿の一覧'));
  view.append(row(calling, after));
  const printed = index === 0 ? [] : useList ? run.lines.slice(0, index === 1 ? 2 : 3) : run.lines;
  const screen = box('画面', { tone: run.crashed && index === 2 ? 'warning' : undefined, sub: useList ? 'List と foreach の竿' : 'event の竿' });
  screen.append(printed.length ? list(printed.map((line) => ({ text: line.trim(), tone: line.includes('止まった') ? 'warning' : undefined })), '画面') : el('div', 'gpv-sub', '(まだ釣れていない)'));
  view.append(screen);
}

// ---- module ------------------------------------------------------------------------------------------

const titles: Record<Kind, string> = {
  notify: '釣れたことを順に知らせる',
  lapsed: '解除を忘れた大会',
  during: '知らせの途中で解除する',
};

export default {
  title: '観察者の図',
  summary: '竿が釣れたことを一覧の相手に順に知らせる様子、解除を忘れた相手が呼ばれ続ける様子、知らせの途中で解除したときの違いを、ページの C# の例と同じ魚で段階ごとに確かめます。',
  mount(host, ctx, props = {}) {
    const kind = kindOf(kinds, props.kind, 'notify');
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    switch (kind) {
      case 'notify': {
        const direct = props.mode === 'direct';
        notes = () => notifyNotes(direct);
        render = (stage, step) => renderNotify(stage, step, direct);
        break;
      }
      case 'lapsed':
        notes = lapsedNotes;
        render = renderLapsed;
        break;
      case 'during':
        notes = duringNotes;
        render = renderDuring;
        break;
    }
    const summary = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    const title = typeof props.title === 'string' ? props.title : titles[kind];
    return mountPlayer(host, ctx, { title, summary, steps: notes, render });
  },
} satisfies VizModule;
