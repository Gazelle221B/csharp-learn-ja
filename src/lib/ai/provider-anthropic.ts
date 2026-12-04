import Anthropic from '@anthropic-ai/sdk';
import type { MessageParam } from '@anthropic-ai/sdk/resources/messages';
import type { BetaMessageParam } from '@anthropic-ai/sdk/resources/beta/messages';
import type { AISettings } from './config';
import { normalizeBaseURL } from './config';
import { AIServiceError, UnexpectedResponseError, redactKey } from './errors';
import { readModelNames } from './model-list';
import type { AIMessage, AIReply } from './provider';

const fallbackModels = new Set(['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-fable-5-2', 'claude-fable-5-1', 'claude-opus-5']);

function clientFor(settings: AISettings) {
  const baseURL = normalizeBaseURL(settings.baseURL);
  const allowed = new URL(`${baseURL}/`);
  return new Anthropic({
    apiKey: settings.apiKey,
    baseURL,
    dangerouslyAllowBrowser: true,
    // SDK 1.17 also supports Bearer authentication. Keep the Messages API key header explicit.
    defaultHeaders: { 'x-api-key': settings.apiKey || null, Authorization: null },
    logLevel: 'off',
    openTelemetry: false,
    maxRetries: 0,
    fetch: async (input, init) => {
      const target = new URL(input instanceof Request ? input.url : input.toString());
      if (target.origin !== allowed.origin || !target.pathname.startsWith(allowed.pathname)
        || (settings.apiKey && (target.href.includes(settings.apiKey) || target.href.includes(encodeURIComponent(settings.apiKey))))) {
        throw new TypeError('接続先の URL を確かめてください。');
      }
      const response = await fetch(input, { ...init, redirect: 'error', credentials: 'omit', referrerPolicy: 'no-referrer' });
      // Validate before SDK pagination supplies defaults or accesses malformed data.
      if (response.ok && target.pathname.endsWith('/models')) await readModelNames(response.clone());
      return response;
    },
  });
}

function safeError(error: unknown, key: string): never {
  if (error instanceof Anthropic.APIUserAbortError) throw new DOMException('中止しました。', 'AbortError');
  if (error instanceof Anthropic.APIConnectionError && error.cause instanceof UnexpectedResponseError) throw error.cause;
  if (error instanceof Anthropic.APIConnectionError) throw new TypeError('接続先に届きませんでした。');
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError
    || error instanceof Anthropic.NotFoundError || error instanceof Anthropic.RateLimitError
    || error instanceof Anthropic.InternalServerError || error instanceof Anthropic.APIError) {
    throw new AIServiceError(error.status ?? 0, redactKey(error.apiMessage ?? '設定を確かめてからもう一度。', key));
  }
  if (error instanceof Error) throw new Error(redactKey(error.message, key));
  throw new Error('処理に失敗しました。設定を確かめてからもう一度。');
}

export async function listAnthropicModels(settings: AISettings, signal?: AbortSignal): Promise<string[]> {
  try {
    signal?.throwIfAborted();
    const names: string[] = [];
    for await (const model of clientFor(settings).models.list({}, { signal })) names.push(model.id);
    return names;
  } catch (error) {
    if (signal?.aborted) throw new DOMException('中止しました。', 'AbortError');
    if (error instanceof TypeError || error instanceof SyntaxError) throw new UnexpectedResponseError();
    return safeError(error, settings.apiKey);
  }
}

export async function sendAnthropicMessage(
  settings: AISettings,
  history: AIMessage[],
  system: string,
  onText: (text: string) => void,
  signal: AbortSignal,
): Promise<AIReply> {
  signal.throwIfAborted();
  const client = clientFor(settings);
  const params = { model: settings.model, max_tokens: settings.maxTokens, system };
  const stream = settings.baseURL === 'https://api.anthropic.com' && fallbackModels.has(settings.model)
    ? client.beta.messages.stream({ ...params, messages: history as BetaMessageParam[], betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }, { signal }).on('text', onText)
    : client.messages.stream({ ...params, messages: history as MessageParam[] }, { signal }).on('text', onText);
  const abort = () => stream.abort();
  signal.addEventListener('abort', abort, { once: true });
  try {
    const message = await stream.finalMessage();
    const notice = message.stop_reason === 'refusal' ? 'この質問には答えられないと AI が判断しました'
      : message.stop_reason === 'max_tokens' ? '回答が長すぎて途中で切れました' : undefined;
    return { assistant: { role: 'assistant', content: message.content }, notice };
  } catch (error) {
    if (signal.aborted) throw new DOMException('中止しました。', 'AbortError');
    return safeError(error, settings.apiKey);
  } finally {
    signal.removeEventListener('abort', abort);
  }
}
