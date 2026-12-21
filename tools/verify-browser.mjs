import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { combineVariantRuns, gradeOutput, parseVariants, variantSource } from '../src/lib/grading.mjs';
import { getProblemRunOptions, gradeProblemCase } from '../src/lib/problem-grading.mjs';
import { describeMismatches, readProblemTests } from './problem-tests.mjs';
import { startStaticServer } from './static-server.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const display = (file) => path.relative(root, file).split(path.sep).join('/');

async function sourceFiles(directory, extension = '.cs') {
  const entries = await readdir(directory, { withFileTypes: true });
  if (entries.some((entry) => entry.isFile() && entry.name.endsWith('.local.csproj'))) return [];
  const files = await Promise.all(entries.map((entry) => {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(file, extension);
    return entry.isFile() && file.endsWith(extension) && !file.endsWith('.local.cs') ? [file] : [];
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

function checkResult(result, expected) {
  const errors = result.diagnostics.filter((diagnostic) => diagnostic.severity === 'error');
  if (errors.length) {
    return {
      kind: 'コンパイルエラー',
      details: errors.slice(0, 6).map((error) =>
        `${error.line}:${error.column} ${error.id} ${error.message}`).join('\n'),
    };
  }
  if (result.timedOut) {
    // 何回か動かす演習では、どの回で時間切れになったかがエラーの欄に出る
    return { kind: 'タイムアウト', details: ['実行時間が 10 秒を超えました。', result.stderr.split('\n').slice(0, 6).join('\n')]
      .filter(Boolean).join('\n') };
  }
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
  const testsFiles = (await sourceFiles(path.join(root, 'code'), 'tests.json'))
    .filter((file) => path.basename(file) === 'tests.json');
  const problemSources = new Set(testsFiles.flatMap((file) =>
    ['starter.cs', 'solution.cs'].map((name) => path.join(path.dirname(file), name))));
  const jobs = files.filter((file) => !problemSources.has(file)).map((file) => ({
    file, label: display(file), compileOnly: file.endsWith('.starter.cs'),
  }));
  const failures = [];
  for (const testsFile of testsFiles) {
    try {
      const tests = await readProblemTests(testsFile);
      const directory = path.dirname(testsFile);
      const starter = path.join(directory, 'starter.cs');
      jobs.push({ file: starter, label: display(starter), compileOnly: true });
      for (const test of tests) {
        jobs.push({
          file: path.join(directory, 'solution.cs'),
          label: display(testsFile) + ' / ' + test.name,
          test,
        });
      }
    } catch (error) {
      failures.push({ file: display(testsFile), kind: 'テスト定義エラー', details: error.message });
    }
  }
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
    console.log(`ブラウザ C# 検証 ${files.length} ファイル / 課題 ${testsFiles.length} 件 / ${jobs.length} チェック (Chromium / ${site.url})`);
    for (const [index, job] of jobs.entries()) {
      const { file, label, test, compileOnly } = job;
      try {
        const stem = file.slice(0, -3);
        // 初期コードも、解答と同じ動かし方のどれでもコンパイルできることを確かめる
        const variantsFile = stem.replace(/\.starter$/, '') + '.variants.json';
        const [code, stdin, expected, variantsText] = await Promise.all([
          readFile(file, 'utf8'), optionalText(stem + '.in'), optionalText(stem + '.out'),
          test ? undefined : optionalText(variantsFile),
        ]);
        const options = { timeoutMs: 10_000, compileOnly: Boolean(compileOnly),
          ...(test ? getProblemRunOptions(test) : {}) };
        const runOnce = (source) => page.evaluate(({ code, stdin, options }) =>
          window.__browserRunner.run(code, stdin, options),
        { code: source, stdin: test ? test.stdin ?? '' : stdin ?? '', options });
        let result;
        if (variantsText === undefined) {
          result = await runOnce(code);
        } else {
          const variants = parseVariants(variantsText);
          const results = [];
          for (const variant of variants) results.push(await runOnce(variantSource(code, variant)));
          result = combineVariantRuns(variants, results);
        }
        let failure = checkResult(result, test || compileOnly ? undefined : expected);
        if (!failure && test) {
          const grade = gradeProblemCase(test, result);
          if (!grade.passed) failure = { kind: '出力不一致', details: describeMismatches(grade.mismatches) };
        }
        if (failure) {
          failures.push({ file: label, ...failure });
          console.log(`失敗 ${label} (${failure.kind})`);
        }
      } catch (error) {
        failures.push({ file: label, kind: '検証エラー', details: error.message });
      }
      if ((index + 1) % 25 === 0 || index + 1 === jobs.length) {
        console.log(`検証済み ${index + 1}/${jobs.length} / 失敗 ${failures.length}`);
      }
    }
    const total = jobs.length + failures.filter((failure) => failure.kind === 'テスト定義エラー').length;
    console.log(`\n結果 ${total - failures.length} 成功 / ${failures.length} 失敗 / ${total} 件`);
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
