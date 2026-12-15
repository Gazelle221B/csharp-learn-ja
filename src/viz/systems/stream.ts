import { esc } from './html.ts';

export type StreamMode = 'line' | 'length';
const encoder = new TextEncoder();
const decode = (bytes: readonly number[]) => new TextDecoder().decode(new Uint8Array(bytes));
const newline = 10;

/** 改行を後ろに付けるか、中身の長さを前に付けるか。どちらも同じ 2 通を送る。 */
export function pack(messages: readonly string[], mode: StreamMode): number[] {
  return messages.flatMap((message) => {
    const body = [...encoder.encode(message)];
    return mode === 'line' ? [...body, newline] : [body.length, ...body];
  });
}

export interface Arrival { chunk: number[]; naive: string; done: string[]; pending: number[] }

/** code/systems/06-stream の lines.cs・length.cs と同じ手順で、届くたびに組み立てる。 */
export function assemble(bytes: readonly number[], sizes: readonly number[], mode: StreamMode): Arrival[] {
  let pending: number[] = [];
  let from = 0;
  return sizes.map((size) => {
    const chunk = bytes.slice(from, from + size);
    from += size;
    pending = [...pending, ...chunk];
    const done: string[] = [];
    while (true) {
      const start = mode === 'line' ? 0 : 1;
      const end = mode === 'line' ? pending.indexOf(newline) : 1 + (pending[0] ?? Infinity);
      if (end < 0 || end > pending.length) break;
      done.push(decode(pending.slice(start, end)));
      pending = pending.slice(mode === 'line' ? end + 1 : end);
    }
    return { chunk, naive: decode(chunk), done, pending };
  });
}

export const sampleMessages = ['ねこ', 'いぬ'];
export interface StreamState { mode: StreamMode; size: number; at: number }
export const initialStream: StreamState = { mode: 'line', size: 4, at: 1 };

export function arrivals({ mode, size }: Pick<StreamState, 'mode' | 'size'>): Arrival[] {
  const bytes = pack(sampleMessages, mode);
  const sizes = Array.from({ length: Math.ceil(bytes.length / size) }, (_, index) =>
    Math.min(size, bytes.length - index * size));
  return assemble(bytes, sizes, mode);
}

const hex = (byte: number) => byte.toString(16).toUpperCase().padStart(2, '0');
/** 長さのバイトのように目に見えない文字は、番号で示す。 */
const visible = (text: string) => esc(text).replaceAll('\n', '⏎')
  .replace(/[\x00-\x1f]/g, (char) => `[${char.charCodeAt(0)}]`);

export function renderStream(state: StreamState): string {
  const bytes = pack(sampleMessages, state.mode);
  const shown = arrivals(state).slice(0, state.at);
  const now = shown.at(-1)!;
  const arrived = Math.min(bytes.length, state.size * state.at);
  const used = arrived - now.pending.length;
  // 1 通は 7 バイト。区切りや長さは、中身とは別の役目のバイト。
  const marker = (index: number) => index % 7 === (state.mode === 'line' ? 6 : 0);
  const strip = bytes.map((byte, index) => {
    const place = index >= arrived ? 'is-off' : index < used ? 'is-success' : 'is-value';
    const word = index >= arrived ? 'まだ' : index < used ? '使った' : '手元';
    const fresh = index >= arrived - now.chunk.length && index < arrived ? ' is-now' : '';
    const sign = marker(index) ? (state.mode === 'line' ? '区切り' : `長さ${byte}`) : word;
    return `<div class="sys-cell ${place}${fresh}${marker(index) ? ' is-marker' : ''}"><b class="sys-mono">${hex(byte)}</b><small>${sign}</small></div>`;
  }).join('');
  const done = shown.flatMap((step) => step.done);
  const naive = shown.map((step, index) =>
    `<div class="sys-cell ${step.naive.includes('\uFFFD') ? 'is-warning' : 'is-neutral'}${index === shown.length - 1 ? ' is-now' : ''}"><small>${index + 1} 回目</small><b>${visible(step.naive)}</b></div>`).join('');
  const boxes = sampleMessages.map((_, index) =>
    `<div class="sys-cell ${done[index] === undefined ? 'is-off' : 'is-success'}"><small>${index + 1} 通目</small><b>${done[index] === undefined ? '待っている' : esc(done[index]!)}</b></div>`).join('');
  return `<div class="stream-strip">${strip}</div>`
    + `<div class="stream-label">届いた分だけを、その場で文字にすると</div><div class="stream-naive">${naive}</div>`
    + `<div class="stream-label">手元につないで、そろってから文字にすると</div><div class="stream-done">${boxes}`
    + `<div class="sys-cell is-value"><small>手元の残り</small><b>${now.pending.length} バイト</b></div></div>`;
}

export function describeStream(state: StreamState): string {
  const steps = arrivals(state);
  const now = steps[state.at - 1]!;
  const head = `${steps.length} 回のうち ${state.at} 回目。${now.chunk.length} バイト届きました。`;
  const what = state.mode === 'line' ? '区切り' : '長さの分';
  return now.done.length > 0
    ? `${head}${what}までそろったので、「${now.done.join('」「')}」を取り出します。残りは ${now.pending.length} バイトです。`
    : `${head}${what}までそろっていないので、${now.pending.length} バイトを手元に置いて待ちます。`;
}
