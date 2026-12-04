import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

function moduleURL(name, replacements = {}) {
  const source = readFileSync(new URL(name, import.meta.url), 'utf8');
  let js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext } }).outputText;
  for (const [specifier, replacement] of Object.entries(replacements)) js = js.replaceAll(`'${specifier}'`, `'${replacement}'`);
  return `data:text/javascript,${encodeURIComponent(js).replaceAll("'", '%27')}`;
}
const load = (name) => import(moduleURL(name));
const errorsURL = moduleURL('./errors.ts');
const sseURL = moduleURL('./sse.ts', { './errors': errorsURL });
const { readSSE } = await import(sseURL);
const { normalizeBaseURL, PRESETS } = await load('./config.ts');
const { AIServiceError, errorMessage, redactKey } = await load('./errors.ts');

test('SSE assembles split lines, CRLF, empty lines and comments and ignores reasoning', () => {
  let state = { pending: '', done: false };
  let output = '';
  for (const chunk of [': hello\r\n\ndata: {"choices":[{"delta":{"con', 'tent":"こんにちは","reasoning_content":"秘密"}}]}\r', '\n\ndata: {"choices":[{"delta":{"content":"！"}}]}\n\ndata: [DO', 'NE]\n\ndata: {"choices":[{"delta":{"content":"無視"}}]}\n']) {
    const parsed = readSSE(state, chunk);
    state = parsed.state;
    output += parsed.text;
  }
  assert.equal(output, 'こんにちは！');
  assert.equal(state.done, true);
  assert.equal(readSSE(state, 'data: invalid\n').text, '');
});

test('SSE flushes an unterminated final line and reports malformed responses', () => {
  const state = { pending: '', done: false };
  assert.equal(readSSE(state, 'data: {"choices":[{"delta":{"content":"末尾"}}]}', true).text, '末尾');
  assert.throws(() => readSSE(state, 'data: invalid\n'), /接続先から思っていない形の返事が来ました/);
  assert.throws(() => readSSE(state, 'data: {"error":{"message":"secret"}}\n'), /ストリームのエラー/);
});

test('SSE remembers finish_reason across chunks without requiring DONE', () => {
  const first = readSSE({ pending: '', done: false }, 'data: {"choices":[{"delta":{"content":"回答"},"finish_reason":"stop"}]}\n');
  assert.equal(first.text, '回答');
  assert.equal(first.state.finished, true);
  assert.equal(readSSE(first.state, 'data: {"choices":[],"usage":{}}\n', true).state.finished, true);
});

test('unexpected SSE shapes produce a format error instead of a communication error', () => {
  for (const event of [null, [], 1, {}, { choices: {} }, { choices: [null] }, { choices: [{ delta: 1 }] }, { choices: [{ delta: { content: {} } }] }]) {
    assert.throws(() => readSSE({ pending: '', done: false }, `data: ${JSON.stringify(event)}\n`), (error) => {
      assert.equal(errorMessage(error), '接続先から思っていない形の返事が来ました');
      return true;
    });
  }
});

test('Base URL accepts HTTPS and loopback HTTP with paths and rejects unsafe URLs', () => {
  for (const url of ['https://api.example.test/v1/', 'http://localhost:11434/v1/', 'http://127.0.0.1:8080/', 'http://[::1]:1234/v1/']) {
    assert.equal(normalizeBaseURL(url), url.replace(/\/+$/, ''));
  }
  for (const url of ['', 'x', 'http://example.test', 'http://localhost.example.test', 'javascript:alert(1)', 'https://user:pass@example.test', 'https://example.test?key=secret', 'https://example.test/#secret', 'file:///tmp/a']) {
    assert.throws(() => normalizeBaseURL(url));
  }
  assert.equal(PRESETS.filter(({ model }) => model).length, 1);
  assert.equal(PRESETS[0].model, 'claude-opus-5-5');
});

test('errors map status and redact literal and encoded credentials', () => {
  for (const [status, expected] of [[401, 'キーが正しくない'], [403, 'キーが正しくない'], [404, '見つかりません'], [429, '混雑'], [500, 'AI サービス側'], [529, 'AI サービス側']]) {
    assert.match(errorMessage(new AIServiceError(status, 'unused')), new RegExp(expected));
  }
  const key = 'fake/key+private';
  const message = `service ${key} ${encodeURIComponent(key)}`;
  assert.doesNotMatch(redactKey(message, key), /fake/);
  assert.doesNotMatch(errorMessage(new AIServiceError(400, message), key), /fake/);
  assert.match(errorMessage(new TypeError('fetch failed')), /OLLAMA_ORIGINS/);
});

const dependencies = {
  './config': moduleURL('./config.ts'), './errors': errorsURL, './sse': sseURL,
  './model-list': moduleURL('./model-list.ts', { './errors': errorsURL }),
};
const anthropicURL = moduleURL('./provider-anthropic.ts', { ...dependencies, '@anthropic-ai/sdk': import.meta.resolve('@anthropic-ai/sdk') });
const { sendMessage, listModels } = await import(moduleURL('./provider.ts', { ...dependencies, './provider-anthropic': anthropicURL }));
const settings = { baseURL: 'http://localhost:1234/v1', protocol: 'openai', model: 'fake-model', apiKey: 'fake-key-for-test', maxTokens: 64000 };

test('OpenAI adapter sends only configured endpoint, blocks redirects and preserves stream chunks', async (t) => {
  const original = globalThis.fetch;
  t.after(() => { globalThis.fetch = original; });
  const requests = [];
  globalThis.fetch = async (url, init) => {
    requests.push({ url, init });
    if (url.endsWith('/models')) return Response.json({ data: [{ id: 'fake-model' }, { id: settings.apiKey }, { id: 'fake-model' }] });
    return new Response('data: {"choices":[{"delta":{"content":"一"}}]}\n\ndata: {"choices":[{"delta":{"content":"二"}}]}\n\ndata: [DONE]\n', { headers: { 'Content-Type': 'text/event-stream' } });
  };
  assert.deepEqual(await listModels(settings), ['fake-model']);
  const output = [];
  const controller = new AbortController();
  const reply = await sendMessage(settings, [{ role: 'user', content: '質問' }], '先生', (text) => output.push(text), controller.signal);
  assert.equal(reply.assistant.content, '一二');
  assert.deepEqual(output, ['一二']);
  for (const { url, init } of requests) {
    assert.ok(url.startsWith(settings.baseURL + '/'));
    assert.equal(init.redirect, 'error');
    assert.equal(init.credentials, 'omit');
    assert.equal(init.headers.Authorization, `Bearer ${settings.apiKey}`);
  }
  const request = JSON.parse(requests[1].init.body);
  assert.deepEqual(request.messages, [{ role: 'system', content: '先生' }, { role: 'user', content: '質問' }]);
  assert.equal(request.stream, true);
  assert.equal(request.max_tokens, undefined);
});

test('OpenAI adapter preserves partial output and flags EOF without a completion marker', async (t) => {
  const original = globalThis.fetch;
  t.after(() => { globalThis.fetch = original; });
  const event = 'data: {"choices":[{"delta":{"content":"途中まで"}}]}\n\n';
  for (const [ending, incomplete] of [
    ['', true],
    ['data: {"choices":', true],
    ['data: [DONE]\n', false],
    ['data: {"choices":[{"delta":{},"finish_reason":"stop"}]}', false],
  ]) {
    globalThis.fetch = async () => new Response(event + ending);
    const output = [];
    const reply = await sendMessage(settings, [{ role: 'user', content: '質問' }], '先生', (text) => output.push(text), new AbortController().signal);
    assert.equal(reply.assistant.content, '途中まで');
    assert.equal(output.join(''), '途中まで');
    assert.equal(reply.incomplete, incomplete);
    assert.equal(reply.notice, incomplete ? '回答が途中で切れた可能性があります' : undefined);
  }
});

test('OpenAI adapter preserves partial output when the response body disconnects', async (t) => {
  const original = globalThis.fetch;
  t.after(() => { globalThis.fetch = original; });
  const event = 'data: {"choices":[{"delta":{"content":"途中まで"}}]}\n\n';
  globalThis.fetch = async () => new Response(new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(event));
    },
    pull(controller) {
      controller.error(new TypeError('response body disconnected'));
    },
  }));
  const output = [];
  const reply = await sendMessage(settings, [], '先生', (part) => output.push(part), new AbortController().signal);
  assert.deepEqual(output, ['途中まで']);
  assert.equal(reply.assistant.content, '途中まで');
  assert.equal(reply.incomplete, true);
  assert.equal(reply.notice, '回答が途中で切れた可能性があります');
});

test('unexpected model list shapes report the Japanese format error for both protocols', async (t) => {
  const original = globalThis.fetch;
  t.after(() => { globalThis.fetch = original; });
  for (const protocol of ['openai', 'anthropic']) {
    for (const body of [null, {}, { data: {} }, { data: [null] }, { data: [{ id: 123 }] }]) {
      globalThis.fetch = async () => Response.json(body);
      await assert.rejects(listModels({ ...settings, protocol }), (error) => {
        assert.equal(errorMessage(error), '接続先から思っていない形の返事が来ました');
        return true;
      });
    }
  }
  globalThis.fetch = async () => new Response('not json');
  await assert.rejects(listModels(settings), /接続先から思っていない形の返事が来ました/);
});

test('Anthropic model validation preserves SDK pagination and actual connection errors', async (t) => {
  const original = globalThis.fetch;
  t.after(() => { globalThis.fetch = original; });
  const requests = [];
  globalThis.fetch = async (url) => {
    requests.push(String(url));
    return Response.json(requests.length === 1
      ? { data: [{ id: 'first-model' }], has_more: true, last_id: 'first-model' }
      : { data: [{ id: 'second-model' }], has_more: false });
  };
  assert.deepEqual(await listModels({ ...settings, protocol: 'anthropic' }), ['first-model', 'second-model']);
  assert.match(requests[1], /after_id=first-model/);
  globalThis.fetch = async () => { throw new TypeError('fetch failed'); };
  await assert.rejects(listModels({ ...settings, protocol: 'anthropic' }), (error) => {
    assert.match(errorMessage(error), /接続先に届きませんでした/);
    return true;
  });
});

function anthropicResponse() {
  const events = [
    ['message_start', { type: 'message_start', message: { id: 'fake-message', type: 'message', role: 'assistant', model: 'fake-model', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 0 } } }],
    ['content_block_start', { type: 'content_block_start', index: 0, content_block: { type: 'thinking', thinking: '', signature: '' } }],
    ['content_block_delta', { type: 'content_block_delta', index: 0, delta: { type: 'thinking_delta', thinking: '考えた内容' } }],
    ['content_block_delta', { type: 'content_block_delta', index: 0, delta: { type: 'signature_delta', signature: 'fake-signature' } }],
    ['content_block_stop', { type: 'content_block_stop', index: 0 }],
    ['content_block_start', { type: 'content_block_start', index: 1, content_block: { type: 'text', text: '' } }],
    ['content_block_delta', { type: 'content_block_delta', index: 1, delta: { type: 'text_delta', text: '回答です' } }],
    ['content_block_stop', { type: 'content_block_stop', index: 1 }],
    ['message_delta', { type: 'message_delta', delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 5 } }],
    ['message_stop', { type: 'message_stop' }],
  ];
  return new Response(events.map(([name, data]) => `event: ${name}\ndata: ${JSON.stringify(data)}\n\n`).join(''), { headers: { 'Content-Type': 'text/event-stream' } });
}

test('Anthropic SDK keeps complete signed content, uses fallback only on supported official models and sends required headers', async (t) => {
  const original = globalThis.fetch;
  t.after(() => { globalThis.fetch = original; });
  const requests = [];
  globalThis.fetch = async (url, init) => {
    requests.push({ url: String(url), init, body: JSON.parse(init.body) });
    return anthropicResponse();
  };
  const anthropic = { ...settings, protocol: 'anthropic', baseURL: 'https://api.anthropic.com', model: 'claude-opus-5-5' };
  const output = [];
  const history = [{ role: 'user', content: '質問' }];
  const first = await sendMessage(anthropic, history, '先生', (text) => output.push(text), new AbortController().signal);
  assert.deepEqual(output, ['回答です']);
  assert.equal(first.assistant.content[0].signature, 'fake-signature');
  await sendMessage(anthropic, [...history, first.assistant, { role: 'user', content: '続き' }], '先生', () => {}, new AbortController().signal);
  assert.deepEqual(requests[1].body.messages[1].content, first.assistant.content);
  await sendMessage({ ...anthropic, baseURL: 'https://api.example.test' }, history, '先生', () => {}, new AbortController().signal);
  await sendMessage({ ...anthropic, model: 'fake-custom-model' }, history, '先生', () => {}, new AbortController().signal);
  for (const { init, body } of requests) {
    const headers = new Headers(init.headers);
    assert.equal(headers.get('x-api-key'), settings.apiKey);
    assert.equal(headers.get('anthropic-dangerous-direct-browser-access'), 'true');
    assert.equal(init.redirect, 'error');
    assert.equal(body.thinking, undefined);
  }
  assert.equal(requests[0].body.fallbacks, 'default');
  assert.match(new Headers(requests[0].init.headers).get('anthropic-beta'), /server-side-fallback-2026-07-01/);
  assert.equal(requests[2].body.fallbacks, undefined);
  assert.equal(requests[3].body.fallbacks, undefined);
});
