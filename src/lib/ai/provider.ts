import { normalizeBaseURL, type AISettings } from './config';
import { AIServiceError, redactKey } from './errors';
import { readModelNames } from './model-list';
import { readSSE, type SSEState } from './sse';
import type { ContentBlock } from '@anthropic-ai/sdk/resources/messages';
import type { BetaContentBlock } from '@anthropic-ai/sdk/resources/beta/messages';

export type AIMessage = { role: 'user'; content: string }
  | { role: 'assistant'; content: string | ContentBlock[] | BetaContentBlock[] };

export interface AIReply {
  assistant: AIMessage;
  notice?: string;
  incomplete?: boolean;
}

function endpoint(settings: AISettings): string {
  const baseURL = normalizeBaseURL(settings.baseURL);
  if (settings.apiKey && (baseURL.includes(settings.apiKey) || baseURL.includes(encodeURIComponent(settings.apiKey)))) {
    throw new Error('Base URL に API キーを入れないでください。キーは API キー欄に入力します。');
  }
  return baseURL;
}

function headers(key: string): HeadersInit {
  return { 'Content-Type': 'application/json', ...(key ? { Authorization: `Bearer ${key}` } : {}) };
}

async function requireOK(response: Response, key: string): Promise<void> {
  if (response.ok) return;
  let detail = '設定を確かめてからもう一度。';
  try {
    const body = await response.json();
    const message = body?.error?.message ?? body?.message;
    if (typeof message === 'string') detail = redactKey(message, key);
  } catch {
    // A non-JSON error response may contain request details. Keep the safe default.
  }
  throw new AIServiceError(response.status, detail);
}

export async function listModels(settings: AISettings, signal?: AbortSignal): Promise<string[]> {
  const baseURL = endpoint(settings);
  let names: string[];
  if (settings.protocol === 'anthropic') {
    const { listAnthropicModels } = await import('./provider-anthropic');
    names = await listAnthropicModels(settings, signal);
  } else {
    const response = await fetch(`${baseURL}/models`, {
      headers: headers(settings.apiKey), signal, redirect: 'error', credentials: 'omit', referrerPolicy: 'no-referrer',
    });
    await requireOK(response, settings.apiKey);
    names = await readModelNames(response);
  }
  return [...new Set(names)].filter((name) => name.length <= 300
    && (!settings.apiKey || (!name.includes(settings.apiKey) && !name.includes(encodeURIComponent(settings.apiKey)))));
}

export async function sendMessage(
  settings: AISettings,
  history: AIMessage[],
  system: string,
  onText: (text: string) => void,
  signal: AbortSignal,
): Promise<AIReply> {
  const baseURL = endpoint(settings);
  if (settings.protocol === 'anthropic') {
    const { sendAnthropicMessage } = await import('./provider-anthropic');
    return sendAnthropicMessage({ ...settings, baseURL }, history, system, onText, signal);
  }
  const messages = [{ role: 'system', content: system }, ...history.map((message) => {
    if (typeof message.content !== 'string') throw new Error('送り方が変わりました。「会話を消す」を押してからもう一度。');
    return message;
  })];
  const response = await fetch(`${baseURL}/chat/completions`, {
    method: 'POST', headers: headers(settings.apiKey), signal,
    redirect: 'error', credentials: 'omit', referrerPolicy: 'no-referrer',
    body: JSON.stringify({ model: settings.model, messages, stream: true }),
  });
  await requireOK(response, settings.apiKey);
  if (!response.body) throw new Error('回答を受け取れませんでした。接続先を確かめてください。');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let state: SSEState = { pending: '', done: false };
  let content = '';
  try {
    while (!state.done) {
      const chunk = await reader.read().catch((error: unknown) => {
        if (signal.aborted || !(error instanceof TypeError)) throw error;
        // Fetch reports a dropped response body as a TypeError after the response headers arrived.
        return null;
      });
      if (!chunk) break;
      const parsed = readSSE(state, decoder.decode(chunk.value, { stream: !chunk.done }), chunk.done);
      state = parsed.state;
      if (parsed.text) {
        content += parsed.text;
        onText(parsed.text);
      }
      if (chunk.done) break;
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
  const incomplete = !state.done && !state.finished;
  return {
    assistant: { role: 'assistant', content },
    incomplete,
    notice: incomplete ? '回答が途中で切れた可能性があります' : undefined,
  };
}
