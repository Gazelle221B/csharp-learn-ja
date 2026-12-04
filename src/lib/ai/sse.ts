export interface SSEState {
  pending: string;
  done: boolean;
}

/** Consumes decoded text chunks without depending on fetch or the DOM. */
export function readSSE(state: SSEState, chunk: string, finish = false): { state: SSEState; text: string } {
  if (state.done) return { state, text: '' };
  const lines = (state.pending + chunk).split('\n');
  const pending = finish ? '' : lines.pop()!;
  let text = '';
  let done = false;
  for (const raw of lines) {
    const line = raw.replace(/\r$/, '');
    if (!line.startsWith('data:')) continue;
    const value = line.slice(5).trim();
    if (!value) continue;
    if (value === '[DONE]') {
      done = true;
      break;
    }
    const event = JSON.parse(value) as { choices?: { delta?: { content?: unknown } }[]; error?: unknown };
    if (event.error) throw new Error('AI サービスからストリームのエラーが返りました。少し待ってからもう一度。');
    const content = event.choices?.[0]?.delta?.content;
    if (typeof content === 'string') text += content;
  }
  return { state: { pending: done ? '' : pending, done }, text };
}
