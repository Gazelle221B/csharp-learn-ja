// ゲームプログラミングのパターン 第7回(イベントキュー)の図です。
// 数はすべて event-queue-model.ts で、ページの C# の例(code/game-patterns/07-event-queue)と同じ手順で求めます。
//   queue  immediate.cs(mode: immediate)、queue.cs、merge.cs(mode: merge)の、積んで上限つきで出す様子
//   chain  chain.cs の、処理の中で積まれたお知らせ(mode: until-empty と per-frame)
import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, badge, box, chips, el, kindOf, list, root, row, slider } from './gp-lib';
import {
  chainFrames, chainLimit, chainPerFrame, chainUntilEmpty, maxPerFrame, noticeLabel, queueTrace,
  type Notice, type QueueFrame,
} from './event-queue-model';

const kinds = ['queue', 'chain'] as const;
type Kind = (typeof kinds)[number];

type QueueMode = 'immediate' | 'queue' | 'merge';
interface QueueState { mode: QueueMode; max: number }

function trace(state: QueueState): QueueFrame[] {
  return queueTrace({ merge: state.mode === 'merge', max: state.mode === 'immediate' ? Infinity : state.max });
}

function noticeList(items: Notice[], label: string, tone?: 'value' | 'warning') {
  return items.length
    ? list(items.map((notice) => ({ text: noticeLabel(notice), tone })), label)
    : el('div', 'gpv-sub', '(なし)');
}

// ---- queue -------------------------------------------------------------------------------------------

function queueNotes(state: QueueState) {
  const frames = trace(state);
  const intro = state.mode === 'immediate'
    ? `出来事が起きたその場で、お知らせを画面に出します。2 フレーム目に、コイン 4 枚とレベルアップが重なります。`
    : `お知らせは列(Queue)の後ろに積むだけにして、画面の係が毎フレーム前から取り出します。1 フレームに出すのは ${state.max} 個までです。${state.mode === 'merge' ? '積むとき、同じお知らせが待っていれば、数を 1 増やすだけにします。' : ''}`;
  const notes = [intro];
  for (const frame of frames) {
    const sent = frame.sent.length ? frame.sent.join('、') : 'なし';
    if (state.mode === 'immediate') {
      notes.push(`${frame.frame} フレーム目: 起きた出来事は ${sent}。起きたその場で全部出すので、このフレームに ${frame.shown.length} 個出ました。${frame.shown.length > maxPerFrame ? '画面がお知らせで埋まってしまいます。' : ''}`);
      continue;
    }
    notes.push(`${frame.frame} フレーム目に積む: 起きた出来事は ${sent}。積み終えて、列に ${frame.queued.length} 個待っています。${state.mode === 'merge' && frame.queued.some((notice) => notice.count > 1) ? '同じお知らせは 1 つにまとまりました。' : ''}`);
    notes.push(`${frame.frame} フレーム目に出す: Update が前から ${frame.shown.length} 個取り出して出しました。待っているのは ${frame.waiting.length} 個で、次のフレームに回ります。`);
  }
  return notes;
}

function renderQueue(stage: HTMLElement, index: number, state: QueueState) {
  const view = root(stage);
  const frames = trace(state);
  const immediate = state.mode === 'immediate';
  const at = index === 0 ? -1 : immediate ? index - 1 : Math.floor((index - 1) / 2);
  const showing = immediate || (index - 1) % 2 === 1;
  const frame = at >= 0 ? frames[at] : undefined;
  const sent = box('起きた出来事', { active: !!frame && !showing, sub: frame ? `${frame.frame} フレーム目` : 'はじめ' });
  sent.append(frame?.sent.length ? list(frame.sent.map((text) => ({ text })), '起きた出来事') : el('div', 'gpv-sub', '(なし)'));
  const screen = box('画面', {
    active: !!frame && showing, tone: frame && frame.shown.length > maxPerFrame ? 'warning' : 'value',
    sub: frame && showing ? `このフレームに ${frame.shown.length} 個` : immediate ? '' : `1 フレームに ${state.max} 個まで`,
  });
  screen.append(noticeList(frame && showing ? frame.shown : [], '画面', frame && frame.shown.length > maxPerFrame ? 'warning' : undefined));
  if (immediate) {
    view.append(row(sent, screen));
  } else {
    const waiting = frame ? (showing ? frame.waiting : frame.queued) : [];
    const queue = box('列 waiting(前 → 後ろ)', { active: !!frame && !showing, sub: `${waiting.length} 個待っている` });
    queue.append(noticeList(waiting, '列'));
    view.append(row(sent, queue));
    view.append(arrow(showing ? `Update: 前から ${state.max} 個まで取り出す` : 'Send: 後ろに積むだけ(すぐ戻る)'));
    view.append(screen);
  }
  view.append(chips(...frames.map((item, i) => badge(`${item.frame} フレーム目 ${item.shown.length} 個`, i === at ? 'accent' : 'neutral'))));
}

// ---- chain -------------------------------------------------------------------------------------------

function chainNotes(untilEmpty: boolean) {
  if (untilEmpty) {
    const shown = chainUntilEmpty();
    return [
      '「レベルが上がった」を出すと称号の係が「称号が増えた」を積み、それを出すとレベルの係がまた積みます。while で列が空になるまで取り出します。',
      ...shown.map((text, i) => `${i + 1} 個目: ${text} を出しました。そのついでに、もう 1 つ積まれたので、列は空になりません。`),
      `${chainLimit} 個で打ち切りました。打ち切らなければ、このフレームは終わらず、画面も入力も止まったままです。`,
    ];
  }
  const frames = chainPerFrame();
  return [
    '同じ積み合いでも、フレームの初めに列の数を数えておき、その数だけ取り出します。取り出している間に積まれた物は、次のフレームに回ります。',
    ...frames.map(({ frame, shown, waiting }) => `${frame} フレーム目: 初めに数えた ${shown.length} 個(${shown.join('、')})だけ出して終わりました。新しく積まれた ${waiting.join('、')} は次のフレームを待ちます。`),
    `${chainFrames} フレームとも、きちんと終わりました。積み合い自体は続いているので、知らせの中で知らせを積まない作りにするのが一番です。`,
  ];
}

function renderChain(stage: HTMLElement, index: number, untilEmpty: boolean) {
  const view = root(stage);
  if (untilEmpty) {
    const shown = chainUntilEmpty();
    const count = Math.min(index, shown.length);
    const frame = box('1 フレーム目(while で空になるまで)', { active: index > 0, tone: index > shown.length ? 'warning' : 'value', sub: `出した ${count} 個` });
    frame.append(count ? list(shown.slice(0, count).map((text, i) => ({ text, active: i === count - 1 && index <= shown.length })), '出したお知らせ') : el('div', 'gpv-sub', '(まだ)'));
    const queue = box('列 waiting', { sub: index > shown.length ? '打ち切った' : '1 個待っている' });
    // 出すたびに、出した物への返事が 1 つ積まれます。待っているのは、最後に出した物への返事です。
    const next = count === 0 ? 'レベルが上がった' : shown[count - 1] === 'レベルが上がった' ? '称号が増えた' : 'レベルが上がった';
    queue.append(list([{ text: next, tone: index > shown.length ? 'warning' : undefined }], '列'));
    view.append(row(frame, queue));
    view.append(arrow(index > shown.length ? `${chainLimit} 個で打ち切り(フレームが終わらない)` : '出すたびに、もう 1 つ積まれる'));
    return;
  }
  const frames = chainPerFrame();
  const at = Math.min(index, frames.length);
  const items = frames.slice(0, at).map(({ frame, shown }) => ({ text: `${frame} フレーム目: ${shown.join('、')}`, active: frame === index }));
  const done = box('終わったフレーム', { active: index > 0, tone: 'value', sub: `${at} フレーム` });
  done.append(items.length ? list(items, '終わったフレーム') : el('div', 'gpv-sub', '(まだ)'));
  const waiting = at > 0 ? frames[at - 1]!.waiting : ['レベルが上がった'];
  const queue = box('列 waiting', { sub: '次のフレームを待つ' });
  queue.append(list(waiting.map((text) => ({ text })), '列'));
  view.append(row(done, queue));
  view.append(arrow(index > frames.length ? '毎フレーム、きちんと終わる' : 'int count = waiting.Count; の数だけ取り出す'));
}

// ---- module ------------------------------------------------------------------------------------------

const titles: Record<Kind, string> = {
  queue: 'お知らせを積んで、後で出す',
  chain: '処理の中で積まれたお知らせ',
};

export default {
  title: 'イベントキューの図',
  summary: 'お知らせをその場で出す場合と、列に積んで 1 フレームに出す数を決めて出す場合、同じお知らせをまとめる場合、処理の中で積まれたお知らせの扱いを、ページの C# の例と同じ出来事で段階ごとに確かめます。',
  mount(host, ctx, props = {}) {
    const kind = kindOf(kinds, props.kind, 'queue');
    let notes: () => string[];
    let render: (stage: HTMLElement, step: number) => void;
    let setup: ((controls: HTMLElement, reset: () => void) => void) | undefined;
    switch (kind) {
      case 'queue': {
        const mode: QueueMode = props.mode === 'immediate' ? 'immediate' : props.mode === 'merge' ? 'merge' : 'queue';
        const state: QueueState = { mode, max: maxPerFrame };
        notes = () => queueNotes(state);
        render = (stage, step) => renderQueue(stage, step, state);
        if (mode !== 'immediate') {
          setup = (controls, reset) => slider(controls, '1 フレームに出す数', 1, 3, 1, state.max, (value) => `${value} 個`, (value) => {
            state.max = value;
            reset();
          });
        }
        break;
      }
      case 'chain': {
        const untilEmpty = props.mode === 'until-empty';
        notes = () => chainNotes(untilEmpty);
        render = (stage, step) => renderChain(stage, step, untilEmpty);
        break;
      }
    }
    const summary = typeof props.summary === 'string' ? props.summary : notes().join(' ');
    const title = typeof props.title === 'string' ? props.title : titles[kind];
    return mountPlayer(host, ctx, { title, summary, steps: notes, setup, render });
  },
} satisfies VizModule;
