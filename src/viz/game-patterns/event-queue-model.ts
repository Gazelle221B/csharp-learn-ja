// 第7回(イベントキュー)の図と、ページの C# の例(code/game-patterns/07-event-queue)で同じ計算をします。
// tools/game-patterns-model-4to7.test.mjs が、ここから作った文字を .out と比べます。

/** immediate.cs・queue.cs・merge.cs の、フレームごとに起きる出来事(t 宝箱、c コイン、l レベル)。 */
export const happenings = ['t', 'ccccl', '', ''];
export const maxPerFrame = 2;

export function noticeText(code: string) {
  return code === 't' ? '宝箱を開けた' : code === 'c' ? 'コインを拾った' : 'レベルが上がった';
}

export interface Notice { text: string; count: number }

export function noticeLabel(notice: Notice) {
  return notice.count > 1 ? `${notice.text} ×${notice.count}` : notice.text;
}

export interface QueueFrame {
  frame: number;
  /** このフレームに起きた出来事(積んだ順)。 */
  sent: string[];
  /** 積み終えた直後に待っている物。 */
  queued: Notice[];
  /** このフレームに画面に出した物。 */
  shown: Notice[];
  /** 出し終えた後も待っている物。 */
  waiting: Notice[];
}

/**
 * queue.cs(merge: false)と merge.cs(merge: true)の 1 フレームずつ。
 * max を Infinity にすると、immediate.cs と同じく、起きたフレームに全部出します。
 */
export function queueTrace(options: { merge?: boolean; max?: number; frames?: string[] } = {}): QueueFrame[] {
  const { merge = false, max = maxPerFrame, frames = happenings } = options;
  const waiting: Notice[] = [];
  return frames.map((codes, index) => {
    const sent = [...codes].map(noticeText);
    for (const text of sent) {
      const same = merge ? waiting.find((notice) => notice.text === text) : undefined;
      if (same) same.count++;
      else waiting.push({ text, count: 1 });
    }
    const queued = waiting.map((notice) => ({ ...notice }));
    const shown: Notice[] = [];
    while (waiting.length > 0 && shown.length < max) shown.push(waiting.shift()!);
    return { frame: index + 1, sent, queued, shown, waiting: waiting.map((notice) => ({ ...notice })) };
  });
}

// ---- chain.cs ----------------------------------------------------------------------------------------

export const chainLimit = 6;
export const chainFrames = 3;

function reply(text: string) {
  return text === 'レベルが上がった' ? '称号が増えた' : 'レベルが上がった';
}

/** chain.cs の前半: 空になるまで取り出すと、1 フレームの中で積み合いが続く(6 個で打ち切り)。 */
export function chainUntilEmpty(limit = chainLimit) {
  const shown: string[] = [];
  let next = 'レベルが上がった';
  while (shown.length < limit) {
    shown.push(next);
    next = reply(next);
  }
  return shown;
}

/** chain.cs の後半: フレームの初めに数えた分だけ取り出すと、新しく積まれた物は次のフレームへ回る。 */
export function chainPerFrame(frames = chainFrames) {
  let waiting = ['レベルが上がった'];
  return Array.from({ length: frames }, (_, index) => {
    const taken = waiting;
    waiting = taken.map(reply);
    return { frame: index + 1, shown: taken, waiting: [...waiting] };
  });
}
