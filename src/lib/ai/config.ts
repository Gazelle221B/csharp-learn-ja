export type AIProtocol = 'anthropic' | 'openai';

export interface AISettings {
  baseURL: string;
  protocol: AIProtocol;
  model: string;
  apiKey: string;
  maxTokens: number;
}

export const PRESETS = [
  { id: 'anthropic', name: 'Anthropic(Claude)', protocol: 'anthropic', baseURL: 'https://api.anthropic.com', model: 'claude-opus-5-5', requiresKey: true },
  { id: 'openai', name: 'OpenAI', protocol: 'openai', baseURL: 'https://api.openai.com/v1', model: '', requiresKey: true },
  { id: 'openrouter', name: 'OpenRouter', protocol: 'openai', baseURL: 'https://openrouter.ai/api/v1', model: '', requiresKey: true },
  { id: 'gemini', name: 'Google Gemini(OpenAI 互換の入口)', protocol: 'openai', baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai', model: '', requiresKey: true },
  { id: 'ollama', name: 'Ollama(自分の PC)', protocol: 'openai', baseURL: 'http://localhost:11434/v1', model: '', requiresKey: false },
  { id: 'lmstudio', name: 'LM Studio(自分の PC)', protocol: 'openai', baseURL: 'http://localhost:1234/v1', model: '', requiresKey: false },
  { id: 'custom', name: 'その他(自分で入力)', protocol: 'openai', baseURL: '', model: '', requiresKey: false },
] as const;

export function normalizeBaseURL(value: string): string {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    throw new Error('Base URL を https:// から入力してください。自分の PC の接続先は http://localhost なども使えます。');
  }
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && loopback)) {
    throw new Error('Base URL は https:// にしてください。http:// は localhost・127.0.0.1・[::1] だけで使えます。');
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error('Base URL にユーザー名・パスワード・クエリ・# は入れないでください。キーは API キー欄に入力します。');
  }
  return url.href.replace(/\/+$/, '');
}
