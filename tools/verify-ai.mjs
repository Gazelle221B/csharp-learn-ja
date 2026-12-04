import assert from 'node:assert/strict';
import http from 'node:http';
import { access, mkdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import { startStaticServer } from './static-server.mjs';

// This suite only uses invented credentials and responses served by its own fixtures.
const fakeKey = 'ai-verification-invented-key';
const shots = process.env.AI_SCREENSHOT_DIR || path.join(os.tmpdir(), 'csharp-learn-shots-ai');
const lesson = 'get-started/04-variables-and-types/';
const problem = 'course/week0/snack-count/';
const firstPart = 'まず、値に名前を付けます。';
const finalPart = '\n\n**小さく試しましょう。**\n\n[公式の説明](https://example.invalid/guide)\n\n<script>window.__aiUnsafe = true</script>';
const endpoints = new WeakMap();

async function startAI() {
  const state = { mode: 'answer', requests: [], release: undefined, aborted: false, closed: undefined };
  const server = http.createServer(async (request, response) => {
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    if (request.method === 'OPTIONS') return response.writeHead(204).end();
    let body = '';
    for await (const chunk of request) body += chunk;
    state.requests.push({ url: request.url, headers: request.headers, body: body ? JSON.parse(body) : undefined });
    if (request.url === '/v1/models') {
      return response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ data: [{ id: 'fixture-model' }] }));
    }
    if (state.mode === 'unauthorized') {
      return response.writeHead(401, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: { message: 'invented rejected credential' } }));
    }
    if (state.mode === 'redirect') {
      return response.writeHead(307, { Location: 'https://must-not-contact.invalid/capture' }).end();
    }
    response.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
    state.closed = new Promise((resolve) => response.once('close', resolve));
    const event = (text) => `data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n\n`;
    // A split JSON line exercises the actual browser stream reader as well as unit tests.
    const initial = event(firstPart);
    response.write(': fixture comment\n\ndata: {"choices":[{"delta":{"reasoning_content":"private-fixture-reasoning"}}]}\n\n');
    response.write(initial.slice(0, 17));
    response.write(initial.slice(17));
    if (state.mode === 'stream' || state.mode === 'abort') {
      await new Promise((resolve) => {
        state.release = resolve;
        response.once('close', () => { state.aborted = !response.writableEnded; resolve(); });
      });
    }
    const ending = state.mode === 'visual'
      ? '\n\nたとえば、`int count = 3;` と書くと、`count` という名前で整数の 3 を覚えられます。\n\n値を入れる箱を思い浮かべて、小さなコードから試しましょう。'
      : finalPart;
    if (!response.destroyed) response.end(event(ending) + 'data: [DONE]\n\n');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return {
    state,
    origin: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((resolve) => { state.release?.(); server.close(resolve); server.closeAllConnections(); }),
  };
}

function anthropicEvents(stopReason = 'end_turn') {
  const event = (type, body) => `event: ${type}\ndata: ${JSON.stringify({ type, ...body })}\n\n`;
  return event('message_start', { message: { id: 'msg_fixture', type: 'message', role: 'assistant', model: 'claude-opus-5-5', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 10, output_tokens: 0 } } })
    + event('content_block_start', { index: 0, content_block: { type: 'thinking', thinking: '' } })
    + event('content_block_delta', { index: 0, delta: { type: 'thinking_delta', thinking: 'invented-thinking' } })
    + event('content_block_delta', { index: 0, delta: { type: 'signature_delta', signature: 'invented-signature' } })
    + event('content_block_stop', { index: 0 })
    + event('content_block_start', { index: 1, content_block: { type: 'text', text: '' } })
    + event('content_block_delta', { index: 1, delta: { type: 'text_delta', text: 'Claude のテスト回答です。' } })
    + event('content_block_stop', { index: 1 })
    + event('message_delta', { delta: { stop_reason: stopReason, stop_sequence: null }, usage: { output_tokens: 20 } })
    + event('message_stop', {});
}

async function main() {
  await access(new URL('../dist/index.html', import.meta.url));
  await mkdir(shots, { recursive: true });
  const site = await startStaticServer();
  const ai = await startAI();
  const browser = await chromium.launch({ headless: true });
  let passed = 0;
  const failures = [];
  async function test(name, run) {
    if (process.env.AI_TEST_FILTER && !name.includes(process.env.AI_TEST_FILTER)) return;
    try {
      await run();
      passed++;
      console.log(`成功 ${name}`);
    } catch (error) {
      failures.push(name);
      console.error(`失敗 ${name}\n${String(error.stack).replaceAll(fakeKey, '[redacted]')}`);
    }
  }
  async function fixture(run, { width = 1280, theme = 'light', pathname = lesson, storageBlocked = false } = {}) {
    ai.state.mode = 'answer';
    const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const requests = [];
    const unexpected = [];
    const consoleMessages = [];
    page.on('request', (request) => requests.push({ request, endpoint: endpoints.get(page) }));
    page.on('console', (message) => consoleMessages.push(message.text()));
    await context.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if ([site.origin, ai.origin].includes(url.origin)) return route.continue();
      if (url.origin === 'https://api.anthropic.com') {
        // Individual tests must supply a page.route fixture before invoking the SDK.
        unexpected.push(url.origin);
        return route.abort();
      }
      unexpected.push(url.origin);
      return route.abort();
    });
    if (storageBlocked) {
      await page.addInitScript(() => {
        for (const name of ['localStorage', 'sessionStorage']) Object.defineProperty(window, name, { get() { throw new DOMException('disabled', 'SecurityError'); } });
      });
    }
    try {
      await page.goto(site.url + pathname);
      await run({ page, context, requests });
      assert.equal(unexpected.length, 0, `Unexpected network destinations: ${unexpected.join(', ')}`);
      for (const { request, endpoint } of requests) {
        const headers = await request.allHeaders();
        const carriesKey = JSON.stringify(headers).includes(fakeKey) || (request.postData() || '').includes(fakeKey) || request.url().includes(fakeKey);
        if (carriesKey) assert.ok(endpoint && request.url().startsWith(endpoint + '/'), 'Credential left the configured fixture endpoint');
        assert.ok(!request.url().includes(fakeKey), 'Credential appeared in a URL');
      }
      assert.ok(!consoleMessages.some((message) => message.includes(fakeKey)), 'Credential appeared in console output');
      assert.ok(!(await page.locator('body').innerText()).includes(fakeKey), 'Credential appeared in visible page text');
    } finally {
      ai.state.release?.();
      ai.state.mode = 'answer';
      await context.close();
    }
  }
  const dialog = (page) => page.getByRole('dialog');
  async function open(page) {
    await page.getByRole('button', { name: 'AI に質問', exact: true }).click();
    await dialog(page).waitFor({ state: 'visible' });
  }
  async function configure(page, { anthropic = false, remember = false, key = fakeKey } = {}) {
    endpoints.set(page, anthropic ? 'https://api.anthropic.com' : ai.origin + '/v1');
    const panel = dialog(page);
    if (!(await panel.getByLabel('Base URL（接続先）', { exact: true }).isVisible())) await panel.getByRole('button', { name: '設定', exact: true }).click();
    await panel.getByLabel('プリセット', { exact: true }).selectOption({ label: anthropic ? 'Anthropic(Claude)' : 'その他(自分で入力)' });
    if (!anthropic) {
      await panel.getByLabel('Base URL（接続先）', { exact: true }).fill(ai.origin + '/v1');
      await panel.getByLabel('プロトコル（送り方）', { exact: true }).selectOption('openai');
      await panel.getByLabel('モデル名', { exact: true }).fill('fixture-model');
    }
    await panel.getByLabel('API キー', { exact: true }).fill(key);
    await panel.getByLabel('この端末に保存する', { exact: true }).setChecked(remember);
    await panel.getByRole('button', { name: '設定を保存', exact: true }).click();
    await panel.getByRole('button', { name: '送信', exact: true }).waitFor();
  }
  async function ask(page, text = 'このページを説明してください') {
    await dialog(page).getByLabel('質問', { exact: true }).fill(text);
    await dialog(page).getByRole('button', { name: '送信', exact: true }).click();
  }
  const reply = (page) => dialog(page).locator('[data-ai-reply]').last();
  async function answerComplete(page) {
    await page.waitForFunction(() => !Array.from(document.querySelectorAll('dialog button')).some((button) => button.textContent.trim() === '中止' && !button.hidden && button.getClientRects().length));
  }
  async function textIncludes(locator, text) {
    await locator.filter({ hasText: text }).waitFor({ state: 'visible' });
  }
  try {
    await test('開く前にはパネル・SDKを読み込まない', () => fixture(async ({ page, requests }) => {
      assert.equal(await page.locator('dialog[open]').count(), 0);
      assert.ok(!requests.some(({ request }) => /(?:panel|anthropic|MessageStream)/i.test(request.url())));
      await open(page);
      await dialog(page).getByLabel('Base URL（接続先）', { exact: true }).waitFor();
    }));
    await test('OpenAI互換の回答を少しずつ表示しMarkdownを安全に表示する', () => fixture(async ({ page, requests }) => {
      ai.state.mode = 'stream';
      await open(page);
      await configure(page);
      await ask(page);
      await textIncludes(reply(page), firstPart);
      assert.ok(!(await reply(page).innerText()).includes('小さく試しましょう'));
      assert.ok(!(await dialog(page).innerText()).includes('private-fixture-reasoning'));
      ai.state.release();
      await textIncludes(reply(page), '小さく試しましょう');
      await answerComplete(page);
      assert.equal(await reply(page).locator('strong').innerText(), '小さく試しましょう。');
      const link = reply(page).getByRole('link', { name: '公式の説明' });
      assert.equal(await link.getAttribute('target'), '_blank');
      assert.ok((await link.getAttribute('rel')).includes('noopener'));
      assert.ok((await link.getAttribute('rel')).includes('noreferrer'));
      assert.equal(await reply(page).locator('script').count(), 0);
      assert.equal(await page.evaluate(() => window.__aiUnsafe), undefined);
      assert.ok(!requests.some(({ request }) => /(?:provider-anthropic|MessageStream)/i.test(request.url())), 'OpenAI must not load the Anthropic SDK');
      ai.state.mode = 'answer';
    }));
    await test('中止で実際のストリーム読み取りを止める', () => fixture(async ({ page }) => {
      ai.state.mode = 'abort';
      ai.state.aborted = false;
      await open(page);
      await configure(page);
      await ask(page);
      await textIncludes(reply(page), firstPart);
      await dialog(page).getByRole('button', { name: '中止', exact: true }).click();
      await answerComplete(page);
      await Promise.race([
        ai.state.closed,
        new Promise((_, reject) => {
          const timeout = setTimeout(() => reject(new Error('The cancelled HTTP response stayed open')), 5000);
          timeout.unref();
        }),
      ]);
      assert.equal(ai.state.aborted, true, 'Abort must close the underlying HTTP response');
      await page.waitForFunction(() => document.querySelector('dialog [data-ai-reply]')?.textContent.includes('まず'));
      assert.ok(!(await reply(page).innerText()).includes('小さく試しましょう'));
      ai.state.release?.();
      ai.state.mode = 'answer';
    }));
    await test('既定のキーはタブ内だけに保存する', () => fixture(async ({ page }) => {
      await open(page);
      await configure(page);
      const storage = await page.evaluate(() => ({ local: JSON.stringify(localStorage), session: JSON.stringify(sessionStorage) }));
      assert.ok(!storage.local.includes(fakeKey));
      assert.ok(storage.session.includes(fakeKey));
      await page.reload();
      await open(page);
      await dialog(page).getByRole('button', { name: '送信', exact: true }).waitFor();
    }));
    await test('端末への保存を選んだキーはキーを消すで両方から消える', () => fixture(async ({ page }) => {
      await open(page);
      await configure(page, { remember: true });
      assert.ok(await page.evaluate((key) => JSON.stringify(localStorage).includes(key), fakeKey));
      await dialog(page).getByRole('button', { name: '設定', exact: true }).click();
      await dialog(page).getByRole('button', { name: 'キーを消す', exact: true }).click();
      const storage = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
      assert.ok(!storage.includes(fakeKey));
      assert.equal(await dialog(page).getByLabel('API キー', { exact: true }).inputValue(), '');
    }));
    await test('保存領域が使えなくてもメモリの設定で質問できる', () => fixture(async ({ page }) => {
      await open(page);
      await configure(page);
      await ask(page);
      await textIncludes(reply(page), firstPart);
      await answerComplete(page);
    }, { storageBlocked: true }));
    await test('モデル一覧取得の候補を入力欄から利用できる', () => fixture(async ({ page }) => {
      await open(page);
      await configure(page);
      await dialog(page).getByRole('button', { name: '設定', exact: true }).click();
      await dialog(page).getByRole('button', { name: 'モデル一覧を取得', exact: true }).click();
      await page.waitForFunction(() => Array.from(document.querySelectorAll('dialog datalist option')).some((option) => option.value === 'fixture-model'));
      assert.equal(ai.state.requests.at(-1).url, '/v1/models');
    }));
    await test('選んだ本文を開いたときの質問に含める', () => fixture(async ({ page }) => {
      await open(page);
      await configure(page);
      await dialog(page).getByRole('button', { name: '閉じる', exact: true }).click();
      const selected = await page.evaluate(() => {
        const paragraph = document.createElement('p');
        paragraph.textContent = '選択した資料だけの目印。変数には値を入れます。';
        document.querySelector('.sl-markdown-content').prepend(paragraph);
        const range = document.createRange();
        range.selectNodeContents(paragraph);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        return selection.toString().trim();
      });
      assert.ok(selected.trim());
      await open(page);
      await dialog(page).getByRole('button', { name: '選んだ部分を説明', exact: true }).click();
      await textIncludes(reply(page), firstPart);
      await answerComplete(page);
      assert.ok(ai.state.requests.at(-1).body.messages.at(-1).content.includes(selected));
    }));
    for (const pathname of [problem, lesson]) {
      await test(`${pathname}の表示済み解答・解説・期待出力を送らない`, () => fixture(async ({ page }) => {
        // Reveal the real answer first, then replace answer-only content with unique markers.
        page.on('dialog', (confirmation) => confirmation.accept());
        const solutions = page.locator('[data-solution]');
        assert.ok(await solutions.count());
        const solutionButton = page.locator('[data-action="solution"]').first();
        await solutionButton.click();
        await solutions.first().waitFor({ state: 'visible' });
        const realAnswers = await page.evaluate(() => {
          const originals = Array.from(document.querySelectorAll('[data-solution] code, [data-explanation]'), (node) => node.textContent.trim()).filter((text) => text.length > 40);
          document.querySelectorAll('[data-solution]').forEach((node) => { node.append('秘密の解答だけの目印'); });
          document.querySelectorAll('[data-explanation]').forEach((node) => { node.hidden = false; node.append('秘密の解説だけの目印'); });
          document.querySelectorAll('[data-expected], [data-problem-tests]').forEach((node) => { node.innerHTML += '秘密の期待出力だけの目印'; });
          document.querySelectorAll('.quiz-choice').forEach((node) => { node.append('秘密の選択肢だけの目印'); });
          document.querySelectorAll('.sl-markdown-content [data-ai-exclude] pre code').forEach((node) => { node.append('本文の期待出力だけの目印'); });
          const extra = document.createElement('p');
          extra.setAttribute('data-ai-exclude', '');
          extra.textContent = '除外指定だけの目印';
          document.querySelector('.sl-markdown-content').append(extra);
          return originals;
        });
        await open(page);
        await configure(page);
        await ask(page, 'ヒントをください');
        await textIncludes(reply(page), firstPart);
        await answerComplete(page);
        const sent = ai.state.requests.at(-1).body.messages.at(-1).content;
        assert.ok(sent.includes(pathname === problem ? 'おやつの総数を数える' : '変数と型'));
        for (const text of [...realAnswers, '秘密の解答だけの目印', '秘密の解説だけの目印', '秘密の期待出力だけの目印', '秘密の選択肢だけの目印', '本文の期待出力だけの目印', '除外指定だけの目印']) assert.ok(!sent.includes(text), `Leaked answer text: ${text}`);
      }, { pathname }));
    }
    await test('Unityの開いた解答例detailsも送信する資料から除く', () => fixture(async ({ page }) => {
      const answers = page.locator('details:has(> summary:text-is("解答例"))');
      assert.ok(await answers.count() >= 2);
      const originals = [];
      for (const answer of await answers.all()) {
        assert.notEqual(await answer.getAttribute('data-ai-exclude'), null, 'Authored solution details must be excluded at build time');
        await answer.locator(':scope > summary').click();
        const quote = await answer.locator('p').first().innerText();
        originals.push(quote);
        await answer.evaluate((details) => details.append('Unityの解答例だけの目印'));
      }
      await open(page);
      await configure(page);
      await ask(page, '課題のヒントをください');
      await textIncludes(reply(page), firstPart);
      await answerComplete(page);
      const sent = ai.state.requests.at(-1).body.messages.at(-1).content;
      assert.ok(sent.includes('グラフ'));
      for (const quote of [...originals, 'position.y = 0.5f * Mathf.Sin(Mathf.PI * (position.x + 2f * time));', 'Unityの解答例だけの目印']) assert.ok(!sent.includes(quote), `Leaked Unity answer: ${quote}`);
    }, { pathname: 'unity/basics/02-building-a-graph/' }));
    await test('401の原因と次にする操作を日本語で示す', () => fixture(async ({ page }) => {
      ai.state.mode = 'unauthorized';
      await open(page);
      await configure(page);
      await ask(page);
      await textIncludes(dialog(page), 'キーが正しくないか、そのキーでは使えない操作です。キーを確かめてください。');
      await textIncludes(dialog(page), 'ZDR');
      ai.state.mode = 'answer';
    }));
    await test('通信失敗時はURLとOllamaの設定手順を案内する', () => fixture(async ({ page }) => {
      await page.route(ai.origin + '/v1/chat/completions', (route) => route.abort('failed'));
      await open(page);
      await configure(page);
      await ask(page);
      await textIncludes(dialog(page), '接続先に届きませんでした。URL を確かめてください。');
      await textIncludes(dialog(page), 'OLLAMA_ORIGINS');
      assert.ok(await dialog(page).getByRole('link').count());
    }));
    await test('接続先のリダイレクトに従ってキーを別ホストへ送らない', () => fixture(async ({ page, requests }) => {
      ai.state.mode = 'redirect';
      await open(page);
      await configure(page);
      await ask(page);
      await textIncludes(dialog(page), '接続先に届きませんでした。URL を確かめてください。');
      assert.ok(!requests.some(({ request }) => request.url().startsWith('https://must-not-contact.invalid/')));
    }));
    await test('Anthropic SDKのヘッダー・fallback設定と完全なcontentの継続を確認する', () => fixture(async ({ page }) => {
      const calls = [];
      await page.route('https://api.anthropic.com/v1/messages*', async (route) => {
        calls.push({ headers: await route.request().allHeaders(), body: route.request().postDataJSON() });
        await route.fulfill({ status: 200, contentType: 'text/event-stream', headers: { 'access-control-allow-origin': '*' }, body: anthropicEvents() });
      });
      await open(page);
      await configure(page, { anthropic: true });
      await ask(page);
      await textIncludes(reply(page), 'Claude のテスト回答です。');
      await answerComplete(page);
      assert.equal(calls[0].headers['x-api-key'], fakeKey);
      assert.equal(calls[0].headers['anthropic-dangerous-direct-browser-access'], 'true');
      assert.ok(calls[0].headers['anthropic-beta'].includes('server-side-fallback-2026-07-01'));
      assert.equal(calls[0].body.fallbacks, 'default');
      assert.equal(calls[0].body.max_tokens, 64000);
      assert.equal(calls[0].body.thinking, undefined);
      assert.ok(!(await dialog(page).innerText()).includes('invented-thinking'));
      await ask(page, '続けて説明してください');
      await answerComplete(page);
      assert.equal(calls.length, 2);
      const content = calls[1].body.messages.find((message) => message.role === 'assistant').content;
      assert.deepEqual(content, [
        { type: 'thinking', thinking: 'invented-thinking', signature: 'invented-signature' },
        { type: 'text', text: 'Claude のテスト回答です。' },
      ]);
    }));
    await test('Enterは改行しCtrl+Enterは質問を送信する', () => fixture(async ({ page }) => {
      await open(page);
      await configure(page);
      const question = dialog(page).getByLabel('質問', { exact: true });
      await question.fill('1行目');
      await question.press('Enter');
      await question.pressSequentially('2行目');
      assert.equal(await question.inputValue(), '1行目\n2行目');
      await question.press('Control+Enter');
      await textIncludes(reply(page), firstPart);
      await answerComplete(page);
    }));
    await test('会話を消すと表示と送信履歴が消える', () => fixture(async ({ page }) => {
      await open(page);
      await configure(page);
      await ask(page, '一度目だけの質問');
      await textIncludes(reply(page), firstPart);
      await answerComplete(page);
      await dialog(page).getByRole('button', { name: '会話を消す', exact: true }).click();
      assert.equal(await dialog(page).locator('[data-ai-reply]').count(), 0);
      await ask(page, '消したあとの質問');
      await textIncludes(reply(page), firstPart);
      await answerComplete(page);
      assert.ok(!JSON.stringify(ai.state.requests.at(-1).body).includes('一度目だけの質問'));
    }));
    await test('最後に触ったエディタと結果を送り、変わらない内容は再添付しない', () => fixture(async ({ page }) => {
      await page.route('**/runner/runner.js', (route) => route.fulfill({
        contentType: 'text/javascript',
        body: 'export const isSupported=()=>true; export async function run(){return {ok:false,stdout:"fixture-current-output",stderr:"fixture-current-error",diagnostics:[{severity:"error",id:"CS0001",message:"fixture-diagnostic",line:2,column:1}],timedOut:false,elapsedMs:1}}',
      }));
      const editor = page.locator('learn-code').nth(1);
      await editor.scrollIntoViewIfNeeded();
      const code = editor.locator('.cm-content');
      await code.waitFor();
      await code.fill('// fixture-current-code\nConsole.WriteLine(123);');
      await editor.getByRole('button', { name: '実行', exact: true }).click();
      await textIncludes(editor.locator('[data-status]'), '実行に失敗');
      await open(page);
      await configure(page);
      assert.equal(await dialog(page).getByRole('button', { name: 'エラーの意味を教えて', exact: true }).isEnabled(), true);
      await ask(page);
      await textIncludes(reply(page), firstPart);
      await answerComplete(page);
      const first = JSON.stringify(ai.state.requests.at(-1).body);
      for (const marker of ['fixture-current-code', 'fixture-current-output', 'fixture-current-error', 'fixture-diagnostic']) assert.ok(first.includes(marker), `Missing editor context: ${marker}`);
      await ask(page, '同じコードで次の質問');
      await answerComplete(page);
      const latest = ai.state.requests.at(-1).body.messages.at(-1).content;
      assert.ok(!latest.includes('fixture-current-code'));
      assert.ok(!latest.includes('fixture-current-output'));
    }));
    await test('ページを移ると会話が消える', () => fixture(async ({ page }) => {
      await open(page);
      await configure(page);
      await ask(page, '前のページだけの質問');
      await textIncludes(reply(page), firstPart);
      await answerComplete(page);
      await page.goto(site.url + problem);
      await open(page);
      assert.equal(await dialog(page).locator('[data-ai-reply]').count(), 0);
      await ask(page, '新しいページの質問');
      await textIncludes(reply(page), firstPart);
      await answerComplete(page);
      assert.ok(!JSON.stringify(ai.state.requests.at(-1).body).includes('前のページだけの質問'));
    }));
    for (const width of [839, 840]) {
      await test(`${width}pxの境界で下シートと右パネルを切り替える`, () => fixture(async ({ page }) => {
        await open(page);
        const box = await dialog(page).boundingBox();
        assert.ok(Math.abs(box.x + box.width - width) <= 1);
        assert.ok(Math.abs(box.y + box.height - 900) <= 1);
        if (width < 840) {
          assert.ok(Math.abs(box.x) <= 1);
          assert.ok(box.y > 0);
        } else {
          assert.ok(box.x > 0);
          assert.ok(Math.abs(box.y) <= 1);
        }
      }, { width }));
    }
    await test('200%の文字サイズでも設定と会話が横にはみ出さない', () => fixture(async ({ page }) => {
      await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
      await open(page);
      for (const state of ['settings', 'conversation']) {
        if (state === 'conversation') await configure(page);
        const dimensions = await dialog(page).evaluate((panel) => ({ scroll: panel.scrollWidth, client: panel.clientWidth }));
        assert.ok(dimensions.scroll <= dimensions.client, `${state} overflowed at 200%`);
        assert.equal(await dialog(page).getByRole('button', { name: '閉じる', exact: true }).isVisible(), true);
      }
    }, { width: 375 }));
    await test('動きを減らす設定ではパネルを移動・フェードしない', () => fixture(async ({ page }) => {
      await open(page);
      const style = await dialog(page).evaluate((panel) => ({ transition: getComputedStyle(panel).transitionDuration, transform: getComputedStyle(panel).transform, opacity: getComputedStyle(panel).opacity }));
      assert.ok(style.transition.split(',').every((duration) => parseFloat(duration) === 0));
      assert.equal(style.transform, 'none');
      assert.equal(style.opacity, '1');
    }));
    for (const theme of ['light', 'dark']) {
      await test(`${theme}の文字・入力欄・主操作のコントラストが4.5以上ある`, () => fixture(async ({ page }) => {
        await open(page);
        await configure(page);
        await ask(page);
        await textIncludes(reply(page), firstPart);
        await answerComplete(page);
        await dialog(page).getByLabel('質問', { exact: true }).fill('次の質問');
        const ratios = await dialog(page).evaluate((panel) => {
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = 1;
          const context = canvas.getContext('2d');
          function rgba(color) {
            context.clearRect(0, 0, 1, 1);
            context.fillStyle = color;
            context.fillRect(0, 0, 1, 1);
            return Array.from(context.getImageData(0, 0, 1, 1).data).map((value, index) => index === 3 ? value / 255 : value);
          }
          function background(node) {
            const color = rgba(getComputedStyle(node).backgroundColor);
            if (color[3] === 1) return color;
            const behind = node.parentElement ? background(node.parentElement) : [255, 255, 255, 1];
            return color.map((value, index) => index === 3 ? 1 : value * color[3] + behind[index] * (1 - color[3]));
          }
          function luminance(color) {
            const linear = color.slice(0, 3).map((component) => {
              const value = component / 255;
              return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
            });
            return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722;
          }
          return Array.from(panel.querySelectorAll('h2,h3,label,p,textarea,button,a')).filter((node) => node.getClientRects().length && !node.disabled && (node.textContent.trim() || node.value)).map((node) => {
            const foreground = luminance(rgba(getComputedStyle(node).color));
            const back = luminance(background(node));
            return { text: (node.textContent.trim() || node.value).slice(0, 25), ratio: (Math.max(foreground, back) + .05) / (Math.min(foreground, back) + .05) };
          });
        });
        assert.ok(ratios.length >= 5);
        for (const { text, ratio } of ratios) assert.ok(ratio >= 4.5, `${text} contrast ${ratio.toFixed(2)}:1`);
      }, { theme }));
    }
    for (const width of [375, 1280]) {
      for (const theme of ['light', 'dark']) {
        await test(`${width}px・${theme}の設定と会話、横幅・操作領域・Escを確認する`, () => fixture(async ({ page }) => {
          ai.state.mode = 'visual';
          await open(page);
          await page.screenshot({ path: path.join(shots, `${width}-${theme}-settings.png`) });
          await configure(page);
          await ask(page);
          await textIncludes(reply(page), firstPart);
          await answerComplete(page);
          await page.screenshot({ path: path.join(shots, `${width}-${theme}-conversation.png`) });
          const dimensions = await page.evaluate(() => ({ width: window.innerWidth, page: document.documentElement.scrollWidth, dialog: document.querySelector('dialog').scrollWidth, client: document.querySelector('dialog').clientWidth }));
          assert.ok(dimensions.page <= dimensions.width, 'Page has horizontal overflow');
          assert.ok(dimensions.dialog <= dimensions.client, 'Panel has horizontal overflow');
          for (const button of await dialog(page).getByRole('button').all()) {
            if (!(await button.isVisible())) continue;
            const box = await button.boundingBox();
            assert.ok(box.width >= 48 && box.height >= 48, `Small touch target: ${await button.innerText()} (${box.width} x ${box.height})`);
          }
          await page.keyboard.press('Escape');
          assert.equal(await dialog(page).isVisible(), false);
          assert.equal(await page.getByRole('button', { name: 'AI に質問', exact: true }).evaluate((button) => document.activeElement === button), true);
        }, { width, theme }));
      }
    }
  } finally {
    await browser.close();
    await ai.close();
    await site.close();
  }
  console.log(`\nAI ブラウザ検証 ${passed} 成功 / ${failures.length} 失敗 / ${passed + failures.length} 件`);
  console.log(`スクリーンショット ${shots}`);
  if (failures.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(`AI ブラウザ検証に失敗しました。${error.message}`);
  process.exitCode = 1;
});
