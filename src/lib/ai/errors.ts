export const CONNECTION_ERROR = '接続先に届きませんでした。URL を確かめてください。自分の PC の Ollama なら、OLLAMA_ORIGINS にこのサイトのアドレスを入れて起動し直す必要があります。';

export class AIServiceError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export class UnexpectedResponseError extends Error {
  constructor() {
    super('接続先から思っていない形の返事が来ました');
  }
}

export function redactKey(message: string, key: string): string {
  let safe = message;
  for (const secret of [key, encodeURIComponent(key)]) {
    if (secret) safe = safe.split(secret).join('（キーを非表示）');
  }
  return safe.replace(/Bearer\s+\S+|\bsk-[\w-]+/gi, '（キーを非表示）').slice(0, 800);
}

export function errorMessage(error: unknown, key = ''): string {
  if (error instanceof TypeError) return CONNECTION_ERROR;
  if (error instanceof AIServiceError) {
    if (error.status === 401 || error.status === 403) return 'キーが正しくないか、そのキーでは使えない操作です。キーを確かめてください。Anthropic で組織のデータ保持ゼロ(ZDR)の設定がある場合は、ブラウザから直接は使えません。';
    if (error.status === 404) return '接続先の URL かモデル名が見つかりません。';
    if (error.status === 429) return '使いすぎの制限か、混雑です。少し待ってからもう一度。';
    if (error.status >= 500) return 'AI サービス側の問題です。少し待ってからもう一度。';
    return `状態番号 ${error.status}。${redactKey(error.message, key)}`;
  }
  return error instanceof Error ? redactKey(error.message, key) : '処理に失敗しました。設定を確かめてからもう一度。';
}
