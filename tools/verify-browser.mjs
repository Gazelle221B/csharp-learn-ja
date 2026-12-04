import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { gradeOutput } from '../src/lib/grading.mjs';
import { startStaticServer } from './static-server.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const display = (file) => path.relative(root, file).split(path.sep).join('/');

async function sourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map((entry) => {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(file);
    return entry.isFile() && file.endsWith('.cs') ? [file] : [];
  }));
  return files.flat().sort();
}

async function optionalText(file) {
  try {
    return await readFile(file, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  }
}

function checkResult(file, result, expected) {
  const errors = result.diagnostics.filter((diagnostic) => diagnostic.severity === 'error');
  if (errors.length) {
    return {
      kind: 'コンパイルエラー',
      details: errors.slice(0, 6).map((error) =>
        `${error.line}:${error.column} ${error.id} ${error.message}`).join('\n'),
    };
  }
  // Starter programs only need to compile. An unfinished program can throw or wait for input.
  if (file.endsWith('.starter.cs')) return;
  if (result.timedOut) return { kind: 'タイムアウト', details: '実行時間が 10 秒を超えました。' };
  if (!result.ok) {
    return { kind: '実行エラー', details: result.stderr.split('\n').slice(0, 6).join('\n') };
  }
  if (expected !== undefined) {
    const grade = gradeOutput(expected, result.stdout);
    if (!grade.correct) {
      const differences = grade.diff.filter((line) => line.kind !== 'equal');
      return {
        kind: '出力不一致',
        details: differences.slice(0, 8).map((line) =>
          `${line.kind === 'removed' ? '- 期待' : '+ 実際'} ${line.text}`).join('\n'),
      };
    }
  }
}

async function main() {
  await access(path.join(root, 'dist/index.html')).catch(() => {
    throw new Error('dist/ がありません。先に npm run build を実行してください。');
  });
  await access(path.join(root, 'dist/runner/runner.js')).catch(() => {
    throw new Error('dist/runner/runner.js がありません。bash runner/build.sh → npm run build を実行してください。');
  });
  const files = await sourceFiles(path.join(root, 'code'));
  const failures = [];
  const site = await startStaticServer();
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto(site.url, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      window.__browserRunner = await import('/csharp-learn-ja/runner/runner.js');
      if (!window.__browserRunner.isSupported()) throw new Error('Chromium がランナーに対応していません。');
      await Promise.race([
        window.__browserRunner.preload(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('ランナーの初期化が 120 秒を超えました。')), 120_000)),
      ]);
    });
    console.log(`ブラウザ C# 検証 ${files.length} ファイル (Chromium / ${site.url})`);
    for (const [index, file] of files.entries()) {
      try {
        const stem = file.slice(0, -3);
        const [code, stdin, expected] = await Promise.all([
          readFile(file, 'utf8'), optionalText(stem + '.in'), optionalText(stem + '.out'),
        ]);
        const result = await page.evaluate(({ code, stdin }) =>
          window.__browserRunner.run(code, stdin ?? '', { timeoutMs: 10_000 }), { code, stdin });
        const failure = checkResult(file, result, expected);
        if (failure) {
          failures.push({ file: display(file), ...failure });
          console.log(`失敗 ${display(file)} (${failure.kind})`);
        }
      } catch (error) {
        failures.push({ file: display(file), kind: '検証エラー', details: error.message });
      }
      if ((index + 1) % 25 === 0 || index + 1 === files.length) {
        console.log(`検証済み ${index + 1}/${files.length} / 失敗 ${failures.length}`);
      }
    }
    console.log(`\n結果 ${files.length - failures.length} 成功 / ${failures.length} 失敗 / ${files.length} 件`);
    if (failures.length) {
      console.error('\n失敗一覧 (- 期待 / + 実際)');
      for (const failure of failures) {
        console.error(`\n${failure.file} [${failure.kind}]\n${failure.details}`);
      }
      process.exitCode = 1;
    }
  } finally {
    await browser?.close();
    await site.close();
  }
}

main().catch((error) => {
  console.error(`ブラウザ検証に失敗しました。${error.message}`);
  process.exitCode = 1;
});
