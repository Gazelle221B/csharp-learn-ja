import { UnexpectedResponseError } from './errors';

export interface SSEState {
  pending: string;
  done: boolean;
  finished?: boolean;
}

/** Consumes decoded text chunks without depending on fetch or the DOM. */
export function readSSE(state: SSEState, chunk: string, finish = false): { state: SSEState; text: string } {
  if (state.done) return { state, text: '' };
  const buffered = state.pending + chunk;
  const lines = buffered.split('\n');
  const pending = finish ? '' : lines.pop()!;
  let text = '';
  let done = false;
  let finished = state.finished;
  for (const [index, raw] of lines.entries()) {
    const line = raw.replace(/\r$/, '');
    if (!line.startsWith('data:')) continue;
    const value = line.slice(5).trim();
    if (!value) continue;
    if (value === '[DONE]') {
      done = true;
      break;
    }
    let event;
    try {
      event = JSON.parse(value);
    } catch {
      if (finish && index === lines.length - 1 && !buffered.endsWith('\n')) break;
      throw new UnexpectedResponseError();
    }
    if (!event || typeof event !== 'object' || Array.isArray(event)) throw new UnexpectedResponseError();
    if (event.error) throw new Error('AI サービスからストリームのエラーが返りました。少し待ってからもう一度。');
    if (!Array.isArray(event.choices)) throw new UnexpectedResponseError();
    const choice = event.choices[0];
    if (event.choices.length && (!choice || typeof choice !== 'object' || Array.isArray(choice))) throw new UnexpectedResponseError();
    if (choice?.delta != null && (typeof choice.delta !== 'object' || Array.isArray(choice.delta))) throw new UnexpectedResponseError();
    const content = choice?.delta?.content;
    if (content != null && typeof content !== 'string') throw new UnexpectedResponseError();
    if (typeof content === 'string') text += content;
    if (typeof choice?.finish_reason === 'string' && choice.finish_reason) finished = true;
  }
  return { state: { pending: done ? '' : pending, done, finished }, text };
}
