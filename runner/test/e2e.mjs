#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../..');
const publicRunnerDir = path.join(repoRoot, 'public', 'runner');
const testDir = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.css': 'text/css; charset=utf-8',
  '.dat': 'application/octet-stream',
};

function startStaticServer() {
  let runner200Hits = [];
  let runner304Hits = [];
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlObj = new URL(req.url || '/', 'http://127.0.0.1');
      let pathname = decodeURIComponent(urlObj.pathname);
      const isRunnerAsset = pathname.startsWith('/csharp-learn-ja/runner/');

      let filePath = null;
      // Simulate GitHub Pages subpath hosting: /csharp-learn-ja/runner/* and /csharp-learn-ja/test/*
      if (isRunnerAsset) {
        const rel = pathname.slice('/csharp-learn-ja/runner/'.length);
        filePath = path.join(publicRunnerDir, rel);
      } else if (pathname.startsWith('/csharp-learn-ja/test/')) {
        const rel = pathname.slice('/csharp-learn-ja/test/'.length) || 'index.html';
        filePath = path.join(testDir, rel);
      } else if (pathname === '/runner/test' || pathname === '/runner/test/') {
        filePath = path.join(testDir, 'index.html');
      } else {
        filePath = path.join(repoRoot, pathname.replace(/^\/+/, ''));
      }

      const resolved = path.resolve(filePath);
      if (!resolved.startsWith(repoRoot) || !fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }

      const ext = path.extname(resolved).toLowerCase();
      const stat = fs.statSync(resolved);
      const etag = `"${stat.size}-${Math.floor(stat.mtimeMs)}"`;

      if (req.headers['if-none-match'] === etag) {
        if (isRunnerAsset) runner304Hits.push(pathname);
        res.writeHead(304, { ETag: etag, 'Cache-Control': 'public, max-age=600' });
        res.end();
        return;
      }

      if (isRunnerAsset) runner200Hits.push(pathname);
      const acceptEncoding = String(req.headers['accept-encoding'] || '');
      if (acceptEncoding.includes('gzip')) {
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Content-Encoding': 'gzip',
          'Cache-Control': 'public, max-age=600',
          ETag: etag,
          Vary: 'Accept-Encoding',
        });
        fs.createReadStream(resolved).pipe(zlib.createGzip({ level: 6 })).pipe(res);
      } else {
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Cache-Control': 'public, max-age=600',
          ETag: etag,
        });
        fs.createReadStream(resolved).pipe(res);
      }
    });

    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        server,
        port: addr.port,
        getRunnerHits: () => ({
          status200: [...runner200Hits],
          status304: [...runner304Hits],
        }),
        resetRunnerHits: () => {
          runner200Hits = [];
          runner304Hits = [];
        },
      });
    });
  });
}

async function loadPlaywright() {
  try {
    return await import('playwright');
  } catch {
    // Fallback to CJS require (honors NODE_PATH)
  }
  const require = createRequire(import.meta.url);
  try {
    return require('playwright');
  } catch {
    // Fallback to npx --package=playwright PATH entry (node_modules/.bin -> ../playwright)
    for (const dir of (process.env.PATH || '').split(path.delimiter)) {
      if (!dir) continue;
      const candidate = path.resolve(dir, '..', 'playwright');
      if (fs.existsSync(path.join(candidate, 'package.json'))) {
        return require(candidate);
      }
    }
    throw new Error(
      'playwright が見つかりません。`npx --yes --package=playwright node runner/test/e2e.mjs` で実行してください。'
    );
  }
}

async function main() {
  if (!fs.existsSync(path.join(publicRunnerDir, 'runner.js'))) {
    console.error('public/runner/runner.js が見つかりません。先に `bash runner/build.sh` を実行してください。');
    process.exit(1);
  }

  const { chromium } = await loadPlaywright();
  const { server, port, getRunnerHits, resetRunnerHits } = await startStaticServer();
  const browser = await chromium.launch({ headless: true });

  const consoleErrors = [];
  const pageErrors = [];
  let downloadedBytes = 0;
  let downloadedRequests = 0;

  try {
    const context = await browser.newContext();
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      pageErrors.push(String(err));
    });
    page.on('response', async (res) => {
      if (res.url().includes('/csharp-learn-ja/runner/') && res.status() === 200) {
        downloadedRequests++;
        try {
          const buf = await res.body();
          downloadedBytes += buf.length;
        } catch {
          // ignore
        }
      }
    });

    // Load via GitHub Pages-style subpath to verify import.meta.url relative loading
    const testUrl = `http://127.0.0.1:${port}/csharp-learn-ja/test/index.html?runner=/csharp-learn-ja/runner/runner.js`;
    await page.goto(testUrl, { waitUntil: 'networkidle' });

    const supported = await page.evaluate(() => window.__runner.isSupported());
    if (!supported) {
      throw new Error('isSupported() returned false in Chromium');
    }

    // Measure initial preload time
    const preloadStart = Date.now();
    await page.evaluate(() => window.__runner.preload());
    const preloadMs = Date.now() - preloadStart;
    console.log(`Initial preload (cold): ${preloadMs}ms (requests=${downloadedRequests}, bytes=${downloadedBytes})`);

    // Run all test cases
    const results = await page.evaluate(() => window.__runAllCases());
    results.push(...await page.evaluate(async () => {
      const cases = [
        {
          id: 'files-read-csv', name: 'CSV を読んで合計する',
          code: 'Console.WriteLine(File.ReadAllLines("input/scores.csv").Skip(1).Sum(line => int.Parse(line.Split(\',\')[1])));',
          options: { files: { 'input/scores.csv': 'name,score\nA,90\nB,80\n' } },
          verify: r => r.ok && r.stdout.trim() === '170',
        },
        {
          id: 'files-write-collect', name: 'ファイルを書いて内容を回収する',
          code: 'Directory.CreateDirectory("output"); File.WriteAllText("output/result.txt", "合計: 170\\n"); Console.WriteLine(Directory.GetCurrentDirectory());',
          options: { collectFiles: ['output/result.txt', 'missing.txt'] },
          verify: r => r.ok && r.files['output/result.txt'] === '合計: 170\n' && !Object.hasOwn(r.files, 'missing.txt'),
        },
        {
          id: 'files-clean-after-exception', name: '例外が起きても書いたファイルを回収する',
          code: 'File.WriteAllText("before-error.txt", "saved"); throw new InvalidOperationException("test");',
          options: { collectFiles: ['before-error.txt'] },
          verify: r => !r.ok && r.files['before-error.txt'] === 'saved',
        },
        {
          id: 'files-isolated', name: '前の実行のファイルが残らない',
          code: 'Console.WriteLine(Directory.GetFiles(".", "*", SearchOption.AllDirectories).Length);',
          options: {},
          verify: r => r.ok && r.stdout.trim() === '0',
        },
        {
          id: 'compile-only', name: 'コンパイルだけで実行しない',
          code: 'throw new InvalidOperationException("must not execute");',
          options: { compileOnly: true },
          verify: r => r.ok && r.stdout === '' && r.stderr === '',
        },
        {
          id: 'collect-error-after-exception', name: '例外で止まった後の回収の失敗も標準エラーに書き、止まった例外は最初のもの',
          code: 'int.Parse("abc");',
          options: { collectFiles: [''] },
          verify: r => !r.ok && r.stderr.includes('System.FormatException') && r.stderr.includes('System.ArgumentException')
            && r.exception?.type === 'System.FormatException' && r.exception.line === 1,
        },
        {
          id: 'exception-message', name: '止まった例外の文を返す',
          code: 'int.Parse("abc");',
          options: {},
          verify: r => !r.ok && r.exception?.type === 'System.FormatException'
            && r.exception.message === "The input string 'abc' was not in a correct format.",
        },
        {
          id: 'exception-message-format', name: '書式のつづりの誤りの文を返す',
          code: 'int number = 42;\nConsole.WriteLine($"{number:Q}");',
          options: {},
          verify: r => !r.ok && r.exception?.type === 'System.FormatException' && r.exception.message === 'Format specifier was invalid.'
            && r.exception.line === 2,
        },
        {
          id: 'invoke-sync', name: '自分で Invoke した例外は、外の TargetInvocationException のまま',
          code: 'typeof(Demo).GetMethod("Crash")!.Invoke(null, null);\n\nclass Demo\n{\n    public static void Crash() => int.Parse("a");\n}',
          options: {},
          verify: r => !r.ok && r.exception?.type === 'System.Reflection.TargetInvocationException'
            && r.stderr.startsWith('System.Reflection.TargetInvocationException') && r.exception.line === 1,
        },
        {
          id: 'invoke-async', name: 'await の後に自分で Invoke した例外も、外の TargetInvocationException のまま',
          code: 'await Task.Yield();\ntypeof(Demo).GetMethod("Crash")!.Invoke(null, null);\n\nclass Demo\n{\n    public static void Crash() => int.Parse("a");\n}',
          options: {},
          verify: r => !r.ok && r.exception?.type === 'System.Reflection.TargetInvocationException'
            && r.stderr.startsWith('System.Reflection.TargetInvocationException') && r.exception.line === 2,
        },
        {
          id: 'line-directive-hidden', name: '#line hidden があれば止まった行を返さない',
          // 隠した行の前に動いた行(1 行目)を、止まった行として返さない
          code: 'Console.WriteLine("A");\n#line hidden\nint.Parse("abc");',
          options: {},
          verify: r => !r.ok && r.exception?.type === 'System.FormatException' && !('line' in r.exception),
        },
        {
          id: 'line-directive-number', name: '#line で行を変えたら止まった行を返さない',
          code: '#line 100 "Program.cs"\nint.Parse("abc");',
          options: {},
          verify: r => !r.ok && r.exception?.type === 'System.FormatException' && !('line' in r.exception),
        },
        {
          id: 'line-directive-inactive', name: '#if で外した #line では止まった行を返す',
          code: '#if false\n#line 100 "Program.cs"\n#endif\nint.Parse("abc");',
          options: {},
          verify: r => !r.ok && r.exception?.type === 'System.FormatException' && r.exception.line === 4,
        },
        {
          id: 'message-read-once', name: '例外の文は1回だけ読み、標準エラーと同じ文を返す',
          code: 'throw new DemoException();\n\nclass DemoException : Exception\n{\n    private int reads;\n    public override string Message => ++reads < 3\n        ? "original message " + reads\n        : throw new InvalidOperationException("third message read");\n}',
          options: {},
          verify: r => !r.ok && r.exception?.type === 'DemoException' && r.exception.message === 'original message 1'
            && r.stderr.startsWith('DemoException: original message 1') && !r.stderr.includes('third message read'),
        },
        {
          id: 'files-reject-traversal', name: '作業フォルダ外の入力パスを拒否する',
          code: 'Console.WriteLine("must not execute");',
          options: { files: { '../escape.txt': 'invalid' } },
          verify: r => !r.ok && r.stdout === '' && r.stderr.includes('ArgumentException'),
        },
      ];
      const results = [];
      let previousDirectory;
      for (const tc of cases) {
        const statuses = [];
        const start = performance.now();
        const result = await window.__runner.run(tc.code, '', {
          ...tc.options, onStatus: status => statuses.push(status),
        });
        if (tc.id === 'files-write-collect') previousDirectory = result.stdout.trim();
        results.push({ id: tc.id, name: tc.name, passed: tc.verify(result), result, statuses, wallMs: Math.round(performance.now() - start) });
      }
      const result = await window.__runner.run(`Console.WriteLine(Directory.Exists(${JSON.stringify(previousDirectory)}));`);
      results.push({ id: 'files-workdir-deleted', name: '実行後に作業フォルダを削除する', passed: result.ok && result.stdout.trim() === 'False', result, statuses: [], wallMs: result.elapsedMs });
      return results;
    }));

    let passedCount = 0;
    let failedCount = 0;
    for (const item of results) {
      const mark = item.passed ? 'PASS' : 'FAIL';
      console.log(
        `[${mark}] ${item.id} (${item.name}) - wall=${item.wallMs}ms, elapsed=${item.result.elapsedMs}ms, statuses=${JSON.stringify(item.statuses)}`
      );
      if (!item.passed) {
        failedCount++;
        console.log('   details:', JSON.stringify(item.result, null, 2));
      } else {
        passedCount++;
        if (item.id === 'runtime-exception') {
          console.log(`   stderr: ${JSON.stringify(item.result.stderr)}`);
        }
      }
    }

    // Also measure a warm 2nd Hello World execution (already compiled runtime & warmed JIT)
    const warmRun = await page.evaluate(() =>
      window.__runner.run('Console.WriteLine("warm");', '', {})
    );
    console.log(
      `Warm subsequent run: ok=${warmRun.ok}, stdout=${JSON.stringify(warmRun.stdout.trim())}, elapsed=${warmRun.elapsedMs}ms`
    );

    // Test browser cache effectiveness by revisiting the page in the same context
    resetRunnerHits();
    const revisitStart = Date.now();
    await page.goto(testUrl, { waitUntil: 'networkidle' });
    await page.evaluate(() => window.__runner.preload());
    const revisitPreloadMs = Date.now() - revisitStart;
    const revisitHits = getRunnerHits();
    console.log(
      `Revisit preload (browser cached): ${revisitPreloadMs}ms (server 200=${revisitHits.status200.length}, 304=${revisitHits.status304.length})`
    );
    if (revisitHits.status200.length > 0) {
      throw new Error(
        `Expected 0 full re-downloads on cached revisit, got ${revisitHits.status200.length}: ${revisitHits.status200.slice(0, 5).join(', ')}`
      );
    }

    if (consoleErrors.length > 0) {
      console.log('Console errors:', consoleErrors);
    }
    if (pageErrors.length > 0) {
      console.log('Page errors:', pageErrors);
    }

    console.log(`\nSummary: ${passedCount} passed, ${failedCount} failed (total ${results.length})`);
    if (failedCount > 0 || !warmRun.ok || pageErrors.length > 0) {
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
