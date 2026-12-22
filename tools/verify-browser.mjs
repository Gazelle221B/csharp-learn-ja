import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { errorGuide } from '../src/data/error-guide.mjs';
import { errorGuideList, learnCandidates, stoppedAtText } from '../src/lib/error-guide.mjs';
import { combineVariantRuns, gradeOutput, parseVariants, variantSource } from '../src/lib/grading.mjs';
import { getProblemRunOptions, gradeProblemCase } from '../src/lib/problem-grading.mjs';
import { describeMismatches, readProblemTests } from './problem-tests.mjs';
import { startStaticServer } from './static-server.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const guideOnly = process.argv.includes('--error-guide');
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

/** 表の `english`(`…` は名前などが入る所)を、メッセージと照らす形にする。 */
function englishPattern(english) {
  const escaped = english.split('…').map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`^${escaped.join('.+?')}$`);
}

/**
 * 本物の英語の文から、`'` で挟まれた名前や値と、何番目かを表す数(`Argument 4` の 4 など)を消し、
 * 決まった所だけを残す。検索はすべての言葉を含むページを探すので、一覧のページにない値
 * (`'abc'` や 4 など)が入ったままでは見つからないため。
 * @param {string} message
 */
function withoutValues(message) {
  return message.replace(/'[^']*'/g, ' ').replace(/\b\d+\b/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * 検索だけで確かめる、表の見本とは別の出方。番号や値が見本と違っても、決まった所で見つかること。
 * `query` があれば、その言葉(導入の例と同じ)でも探す。
 */
const searchSamples = [
  // 4 つ目の値が合わない: Argument 4: cannot convert from 'string' to 'int'
  { id: 'CS1503', sample: 'Show(1, 2, 3, "4");\n\nvoid Show(int a, int b, int c, int d)\n{\n}\n', query: 'cannot convert from' },
];

/** 実行時の例外の行か(コンパイルエラーの番号でなく、型の名前か)。 */
const isRuntime = (id) => !/^CS\d{4}$/.test(id);

/** 補足の箱の場所。コンパイルエラーは診断の 1 件目の下、実行時の例外は「標準エラー・実行時例外」の欄の下。 */
function guideIn(playground, id) {
  return playground.locator(isRuntime(id)
    ? `[data-errors] > .error-guide[data-error-guide="${id}"]`
    : `[data-diagnostics] li .error-guide[data-error-guide="${id}"]`);
}

/**
 * 実行時の例外の見本: コンパイルは通り、ランナーが返す止まった例外(`exception`)がその型で、
 * 英語の文と止まった行が読める。
 */
function checkRuntimeSample(result, { id, sample, english }) {
  const errors = result.diagnostics.filter((diagnostic) => diagnostic.severity === 'error');
  if (errors.length) return { kind: 'コンパイルエラー', details: errors.map((error) => `${error.id} ${error.message}`).join('\n') };
  const { exception } = result;
  if (result.ok || exception?.type !== id) {
    return { kind: '例外の不一致', details: `ok: ${result.ok} exception: ${JSON.stringify(exception)}\n標準エラー: ${result.stderr.split('\n').slice(0, 3).join('\n')}` };
  }
  const message = result.stderr.split(/\r?\n/).find((line) => line.startsWith(`${id}: `))?.slice(id.length + 2) ?? '';
  if (!englishPattern(english).test(message)) return { kind: '英語の文の不一致', details: `表: ${english}\n実際: ${message}` };
  const lines = sample.trimEnd().split('\n').length;
  if (!exception.line || exception.line > lines) {
    return { kind: '止まった行の不一致', details: `行: ${exception.line ?? 'なし'}(見本は ${lines} 行)\n${result.stderr}` };
  }
}

/**
 * エラーの補足の表にある `sample` を本物の実行環境で動かし、その番号が 1 件目に出ることを確かめる。
 * 実行時の例外は、その型の例外で止まり、止まった行が読めることを確かめる。
 */
async function checkGuideSamples(page, failures) {
  // 本物のランナーが返した英語の文(名前や値が入った形)。一覧のページの検索で使う
  const real = [];
  for (const entry of errorGuide) {
    const { id, sample, english } = entry;
    const label = `src/data/error-guide.mjs / ${id}`;
    try {
      const result = await page.evaluate((code) => window.__browserRunner.run(code, '', { timeoutMs: 10_000 }), sample);
      if (isRuntime(id)) {
        const failure = checkRuntimeSample(result, entry);
        if (failure) failures.push({ file: label, ...failure });
        else real.push({ id, message: result.exception.message ?? '' });
        continue;
      }
      const first = result.diagnostics.find((diagnostic) => diagnostic.severity === 'error');
      if (!first || first.id !== id) {
        failures.push({ file: label, kind: '番号の不一致',
          details: `1 件目のエラー: ${first ? `${first.id} ${first.message}` : 'なし'}` });
      } else if (!englishPattern(english).test(first.message)) {
        failures.push({ file: label, kind: '英語の文の不一致', details: `表: ${english}\n実際: ${first.message}` });
      } else {
        real.push({ id, message: first.message });
      }
    } catch (error) {
      failures.push({ file: label, kind: '検証エラー', details: error.message });
    }
  }
  // 例外の文で学ぶページを替える候補: その見本で、その型の例外がその文で止まる
  const byMessage = errorGuide.flatMap((entry) => learnCandidates(entry).flatMap((candidate) =>
    candidate.message === undefined ? [] : [{ id: entry.id, ...candidate }]));
  for (const { id, message, sample } of byMessage) {
    const label = `src/data/error-guide.mjs / ${id} / ${message}`;
    try {
      const { ok, exception } = await page.evaluate((code) => window.__browserRunner.run(code, '', { timeoutMs: 10_000 }), sample);
      if (ok || exception?.type !== id || exception.message !== message) {
        failures.push({ file: label, kind: '例外の文の不一致', details: `ok: ${ok} exception: ${JSON.stringify(exception)}` });
      } else {
        real.push({ id, message: exception.message });
      }
    } catch (error) {
      failures.push({ file: label, kind: '検証エラー', details: error.message });
    }
  }
  // 教材で学ぶ別の原因の文(alsoShown): その見本で、その型の例外がその文の形で止まる
  const alsoShown = errorGuide.flatMap(({ id, alsoShown = [] }) => alsoShown.map((shown) => ({ id, ...shown })));
  for (const { id, english, sample } of alsoShown) {
    const label = `src/data/error-guide.mjs / ${id} / alsoShown / ${english}`;
    try {
      const { ok, exception } = await page.evaluate((code) => window.__browserRunner.run(code, '', { timeoutMs: 10_000 }), sample);
      if (ok || exception?.type !== id || !englishPattern(english).test(exception.message ?? '')) {
        failures.push({ file: label, kind: '例外の文の不一致', details: `ok: ${ok} exception: ${JSON.stringify(exception)}` });
      } else {
        real.push({ id, message: exception.message });
      }
    } catch (error) {
      failures.push({ file: label, kind: '検証エラー', details: error.message });
    }
  }
  // 検索だけで確かめる出方: その番号が 1 件目に出る
  for (const { id, sample, query } of searchSamples) {
    const label = `tools/verify-browser.mjs の検索の見本 / ${id}`;
    try {
      const result = await page.evaluate((code) => window.__browserRunner.run(code, '', { timeoutMs: 10_000 }), sample);
      const first = result.diagnostics.find((diagnostic) => diagnostic.severity === 'error');
      if (first?.id !== id) failures.push({ file: label, kind: '番号の不一致', details: `1 件目のエラー: ${first ? `${first.id} ${first.message}` : 'なし'}` });
      else real.push({ id, message: first.message, query });
    } catch (error) {
      failures.push({ file: label, kind: '検証エラー', details: error.message });
    }
  }
  const count = errorGuide.length + byMessage.length + alsoShown.length + searchSamples.length;
  console.log(`エラーの補足の見本 ${count} 件を確かめました`);
  return { real, count };
}

function contrast([r1, g1, b1], [r2, g2, b2]) {
  const luminance = (values) => {
    const [r, g, b] = values.map((value) => {
      const c = value / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [light, dark] = [luminance([r1, g1, b1]), luminance([r2, g2, b2])].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

/** 押せる所が 48px 以上、文字のコントラストが 4.5 以上、ページが横にはみ出さない。 */
async function assertGuideLooks(page, guide, targets, width, theme) {
  for (const target of targets) {
    const box = await target.boundingBox();
    assert.ok(box && box.height >= 48 && box.width >= 48, `${await target.textContent()} が 48px 未満 ${JSON.stringify(box)}`);
  }
  const colors = await guide.evaluate((element) => {
    const rgb = (value) => value.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
    const background = (node) => {
      for (let current = node; current; current = current.parentElement) {
        const color = getComputedStyle(current).backgroundColor;
        if (!/rgba\(.*,\s*0\)$/.test(color) && color !== 'transparent') return rgb(color);
      }
      return [255, 255, 255];
    };
    return [...element.querySelectorAll(':scope > p'), element.querySelector('summary'), element.querySelector('a')]
      .filter(Boolean).map((node) => ({ color: rgb(getComputedStyle(node).color), background: background(node) }));
  });
  for (const { color, background } of colors) {
    assert.ok(contrast(color, background) >= 4.5, `${theme} のコントラスト ${contrast(color, background).toFixed(2)}`);
  }
  const { clientWidth, scrollWidth } = await page.locator('html').evaluate((html) => ({
    clientWidth: html.clientWidth, scrollWidth: html.scrollWidth,
  }));
  assert.ok(scrollWidth <= clientWidth + 1, `${width}px ではみ出し ${scrollWidth} > ${clientWidth}`);
}

async function runInPlayground(playground, code, action = 'run') {
  const editor = playground.locator('.cm-content');
  await playground.scrollIntoViewIfNeeded();
  await editor.waitFor();
  await editor.fill(code);
  // 前の結果の文が残っていると、待たずに先へ進んでしまう
  await playground.locator('[data-status]').evaluate((status) => { status.textContent = ''; });
  await playground.locator(`[data-action="${action}"]`).click();
  await playground.locator('[data-status]').filter({ hasText: /実行に失敗|実行完了|正解|不正解/ }).waitFor({ timeout: 60_000 });
}

/**
 * 画面の検査: `console.WriteLine("A");` を実行すると、英語の文の下に補足と学ぶページへのリンクが出る。
 * 明るいテーマと暗いテーマは、片方が失敗してももう片方を動かす。実行した組の結果を返す。
 */
async function checkGuideScreen(browser, site, failures) {
  const cases = [[320, 640, 'light'], [375, 667, 'dark']];
  const results = [];
  for (const [width, height, theme] of cases) {
    let page;
    try {
      page = await browser.newPage({ viewport: { width, height }, colorScheme: theme, hasTouch: true });
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.addInitScript((value) => localStorage.setItem('starlight-theme', value), theme);
      await page.goto(site.url + 'get-started/03-hello-world/', { waitUntil: 'networkidle' });
      const playground = page.locator('learn-code:not([data-exercise-id])').first();
      await runInPlayground(playground, 'console.WriteLine("A");');
      const item = playground.locator('[data-diagnostics] li').first();
      const guide = item.locator('.error-guide[data-error-guide="CS0103"]');
      await guide.waitFor();
      assert.match(await item.evaluate((li) => li.firstChild?.textContent ?? ''), /CS0103 — The name 'console' does not exist/);
      const means = errorGuide.find(({ id }) => id === 'CS0103').means.replaceAll('`', '');
      assert.equal((await guide.locator(':scope > p').first().textContent()).trim(), means);
      const details = guide.locator('details');
      assert.equal(await details.evaluate((element) => element.open), false, '「まず確かめる所」は閉じて始まる');
      const summary = details.locator('summary');
      assert.equal((await summary.textContent()).trim(), 'まず確かめる所');
      await summary.focus();
      await page.keyboard.press('Enter');
      assert.equal(await details.evaluate((element) => element.open), true, 'Enter で開く');
      // 03 ではまだ変数を学んでいないので、after 付きの問いは出ない
      assert.equal(await details.locator('li').count(), 2);
      // 学ぶページが今いるページなので、開き直さずに見出しへ移る
      const link = details.locator('a');
      assert.equal((await link.textContent()).trim(), 'このページの「よくあるコンパイルエラー」へ移る');
      const href = await link.getAttribute('href');
      assert.ok(href.startsWith('#'), `ページ内のリンクではありません: ${href}`);
      assert.equal(await page.locator(`[id="${href.slice(1)}"]`).count(), 1, `${href} の見出しがありません`);
      assert.equal(await guide.getByText('1つ目を直して').count(), 0);
      await assertGuideLooks(page, guide, [summary, link], width, theme);
      // リンクを開いても、ページは読み込み直されず、書き換えたコードと診断が残る
      const before = new URL(page.url()).pathname;
      await page.evaluate(() => { window.__guideStay = true; });
      await link.click();
      await page.waitForFunction((id) => location.hash && decodeURIComponent(location.hash.slice(1)) === id,
        decodeURIComponent(href.slice(1)));
      assert.equal(new URL(page.url()).pathname, before);
      assert.equal(await page.evaluate(() => window.__guideStay), true, 'ページが読み込み直されました');
      assert.equal((await playground.locator('.cm-content').textContent()).trim(), 'console.WriteLine("A");');
      assert.equal(await playground.locator('[data-diagnostics] li .error-guide[data-error-guide="CS0103"]').count(), 1);
      await summary.focus();
      await page.keyboard.press('Space');
      assert.equal(await details.evaluate((element) => element.open), false, 'Space で閉じる');

      // 2 件以上なら 1 行を添え、補足は 1 件目だけ
      await runInPlayground(playground, 'console.WriteLine("A");\nConsole.WriteLine("B")');
      await playground.locator('.error-guide').waitFor();
      assert.equal(await playground.locator('.error-guide').count(), 1);
      assert.equal(await playground.locator('[data-diagnostics] > ul > li').count(), 2);
      await playground.locator('[data-diagnostics] li').first().getByText('1つ目を直して、もう一度実行します。').waitFor();
      // 表に無い番号には何も足さない
      await runInPlayground(playground, 'Console.WriteLine("A");\nint 1x = 0;');
      const unknown = (await playground.locator('[data-diagnostics] li').first().textContent()).match(/CS\d{4}/)?.[0];
      assert.ok(unknown && !errorGuide.some(({ id }) => id === unknown), `表に無い番号の見本になっていません(${unknown})`);
      assert.equal(await playground.locator('.error-guide').count(), 0);
      // 正しく動けば補足は消える
      await runInPlayground(playground, 'Console.WriteLine("A");');
      assert.equal(await playground.locator('.error-guide').count(), 0);

      // 実行時の例外: 「標準エラー・実行時例外」の欄の下に、補足と止まった行が付く
      await runInPlayground(playground, 'int count = int.Parse("abc");');
      const runtime = guideIn(playground, 'System.FormatException');
      await runtime.waitFor();
      const format = errorGuide.find(({ id }) => id === 'System.FormatException');
      const notes = runtime.locator(':scope > p');
      assert.equal((await notes.nth(0).textContent()).trim(), format.means.replaceAll('`', ''));
      assert.equal((await notes.nth(1).textContent()).trim(), stoppedAtText(1));
      assert.equal(await notes.count(), 2);
      assert.equal(await playground.locator('.error-guide').count(), 1);
      const runtimeDetails = runtime.locator('details');
      assert.equal(await runtimeDetails.evaluate((element) => element.open), false, '「まず確かめる所」は閉じて始まる');
      const runtimeSummary = runtimeDetails.locator('summary');
      await runtimeSummary.click();
      // 03 では書式も型の変換もまだ学んでいないので、after・from の無い問いだけが出る
      assert.equal(await runtimeDetails.locator('li').count(), format.checks.filter(({ after, from }) => !after && !from).length);
      // 学ぶページ(「文字列」「型変換」)はどちらもまだ先なので、表の学ぶページ(「文字列」)へ送る
      assert.equal(await runtimeDetails.locator('a').count(), 1);
      assert.ok((await runtimeDetails.locator('a').getAttribute('href')).includes(`/${format.learn}/`));
      await assertGuideLooks(page, runtime, [runtimeSummary], width, theme);
      // メソッドの中で止まったら、呼び出した行ではなく止まった行を伝える
      await runInPlayground(playground, 'Show(0);\n\nvoid Show(int n)\n{\n    Console.WriteLine(10 / n);\n}');
      await guideIn(playground, 'System.DivideByZeroException').getByText(stoppedAtText(5), { exact: true }).waitFor();
      assert.equal(await playground.locator('.error-guide').count(), 1);
      // 自分で標準エラーに例外の形の文を書いても、止まった例外(0 で割った)の補足と行を出す
      await runInPlayground(playground,
        'Console.Error.WriteLine("System.FormatException: 前の記録");\nint zero = 0;\nConsole.WriteLine(10 / zero);');
      await guideIn(playground, 'System.DivideByZeroException').getByText(stoppedAtText(3), { exact: true }).waitFor();
      assert.equal(await playground.locator('.error-guide').count(), 1);
      // 例外の文の中に「Program.cs:line 99」があっても、止まった行はその例外の場所の行
      await runInPlayground(playground, 'int.Parse("a\\n  at Program.cs:line 99\\nb");');
      assert.match(await playground.locator('[data-errors] pre').textContent(), /line 99/);
      await guideIn(playground, 'System.FormatException').getByText(stoppedAtText(1), { exact: true }).waitFor();
      assert.equal(await playground.locator('.error-guide').getByText(stoppedAtText(99)).count(), 0);
      // 表に無い例外には何も足さない
      await runInPlayground(playground, 'throw new NotSupportedException();');
      assert.match(await playground.locator('[data-errors] pre').textContent(), /^System\.NotSupportedException/);
      assert.equal(await playground.locator('.error-guide').count(), 0);
      // 自分で MethodInfo.Invoke を呼んで止まったら、await の後でも、外に出た TargetInvocationException のまま伝える
      for (const head of ['', 'await Task.Yield();\n']) {
        await runInPlayground(playground,
          `${head}typeof(Demo).GetMethod("Crash")!.Invoke(null, null);\n\nclass Demo\n{\n    public static void Crash() => int.Parse("a");\n}`);
        assert.match(await playground.locator('[data-errors] pre').textContent(), /^System\.Reflection\.TargetInvocationException/, head);
        assert.equal(await playground.locator('.error-guide').count(), 0, head);
      }
      // #line で行の数え方を変えたら、違う行を伝えないよう、止まった行は出さない
      for (const head of ['Console.WriteLine("A");\n#line hidden', '#line 100 "Program.cs"']) {
        await runInPlayground(playground, `${head}\nint.Parse("abc");`);
        const guide = guideIn(playground, 'System.FormatException');
        await guide.waitFor();
        assert.equal(await guide.getByText('行目で止まりました').count(), 0, head);
      }
      // 例外の後に正しく動けば、補足は消える
      await runInPlayground(playground, 'int.Parse("x");');
      await guideIn(playground, 'System.FormatException').waitFor();
      await runInPlayground(playground, 'Console.WriteLine("A");');
      assert.equal(await playground.locator('.error-guide').count(), 0);

      // 変数を学ぶページの中ではまだ出さず、読み終えた次のページから after 付きの問いも出る
      await page.goto(site.url + 'get-started/04-variables-and-types/', { waitUntil: 'networkidle' });
      const same = page.locator('learn-code:not([data-exercise-id])').first();
      await runInPlayground(same, 'console.WriteLine("A");');
      await same.locator('.error-guide summary').click();
      assert.equal(await same.locator('.error-guide details li').count(), 2);
      await page.goto(site.url + 'get-started/05-strings/', { waitUntil: 'networkidle' });
      const later = page.locator('learn-code:not([data-exercise-id])').first();
      await runInPlayground(later, 'console.WriteLine("A");');
      await later.locator('.error-guide summary').click();
      assert.equal(await later.locator('.error-guide details li').count(), 3);
      // 学ぶページが別のページなら、そのページを開くリンクのまま
      const otherLink = later.locator('.error-guide details a');
      assert.equal((await otherLink.textContent()).trim(), '「はじめてのプログラム」のページを開く');
      assert.ok((await otherLink.getAttribute('href')).endsWith('/get-started/03-hello-world/'));

      // 2 回動かして採点する演習でも、版名付きの診断の下に補足が付く
      await page.goto(site.url + 'advanced/11-project-structure/', { waitUntil: 'networkidle' });
      const exercise = page.locator('learn-code[data-exercise-id="advanced-projects-1"]');
      await exercise.scrollIntoViewIfNeeded();
      await exercise.locator('.cm-content').waitFor();
      await exercise.locator('.cm-content').fill('console.WriteLine("A");');
      await exercise.locator('[data-action="grade"]').click();
      const variantItem = exercise.locator('[data-diagnostics] li').first();
      await variantItem.locator('.error-guide[data-error-guide="CS0103"]').waitFor({ timeout: 60_000 });
      assert.match(await variantItem.evaluate((li) => li.firstChild?.textContent ?? ''), /CS0103 — \[TRIAL あり・TRIAL なし\] The name 'console'/);
      // 片方の回がコンパイルエラー、もう片方が例外で止まっても、補足はコンパイルエラーの 1 つだけ
      await runInPlayground(exercise, '#if TRIAL\nconsole.WriteLine("A");\n#else\nint.Parse("abc");\n#endif', 'grade');
      await exercise.locator('[data-diagnostics] li .error-guide[data-error-guide="CS0103"]').waitFor();
      assert.equal(await exercise.locator('.error-guide').count(), 1);
      // 最初に止まった回の例外が表に無ければ、後の回の例外の補足も出さない
      await runInPlayground(exercise,
        '#if TRIAL\nthrow new Stop();\n#else\nint.Parse("abc");\n#endif\n\nclass Stop : Exception\n{\n}', 'grade');
      assert.match(await exercise.locator('[data-errors] pre').textContent(), /\[TRIAL あり\]\nStop[\s\S]*\[TRIAL なし\]\nSystem\.FormatException/);
      assert.equal(await exercise.locator('.error-guide').count(), 0);
      // 1 つの回だけが止まれば、その例外の補足と、書いたコードの行(足した #define の行を引いた行)を出す
      await runInPlayground(exercise, '#if TRIAL\nint.Parse("abc");\n#endif\nConsole.WriteLine("B");', 'grade');
      await guideIn(exercise, 'System.FormatException').getByText(stoppedAtText(2), { exact: true }).waitFor();
      assert.equal(await exercise.locator('.error-guide').count(), 1);
      // 足した #define の行を引く回でも、#line があれば止まった行を出さない(引きすぎた行を伝えない)
      await runInPlayground(exercise, '#if TRIAL\n#line 100 "Program.cs"\nint.Parse("abc");\n#endif\nConsole.WriteLine("B");', 'grade');
      await guideIn(exercise, 'System.FormatException').waitFor();
      assert.equal(await exercise.locator('.error-guide').getByText('行目で止まりました').count(), 0);

      // 「文字列」のページ: 書式の例外と Substring の範囲の外は、このページの言葉で確かめる所を出す
      await page.goto(site.url + 'get-started/05-strings/', { waitUntil: 'networkidle' });
      const strings = page.locator('learn-code:not([data-exercise-id])').first();
      await runInPlayground(strings, 'int number = 42;\nConsole.WriteLine($"{number:Q}");');
      const formatGuide = guideIn(strings, 'System.FormatException');
      await formatGuide.waitFor();
      assert.match(await strings.locator('[data-errors] pre').textContent(), /Format specifier was invalid/);
      assert.equal((await formatGuide.locator(':scope > p').first().textContent()).trim(),
        errorGuide.find(({ id }) => id === 'System.FormatException').means.replaceAll('`', ''));
      await formatGuide.locator('summary').click();
      const formatChecks = await formatGuide.locator('details li').allTextContents();
      assert.equal(formatChecks.length, 2, formatChecks.join(' / '));
      assert.ok(formatChecks.some((text) => text.includes('書式')), formatChecks.join(' / '));
      assert.ok(!formatChecks.some((text) => text.includes('Parse')), formatChecks.join(' / '));
      assert.equal((await formatGuide.locator('details a').textContent()).trim(), 'このページの「文字列補間と書式指定」へ移る');
      const methods = page.locator('learn-code:not([data-exercise-id])').filter({ hasText: 'Substring(7, 2)' });
      assert.equal(await methods.count(), 1);
      const methodsCode = await readFile(path.join(root, 'code/get-started/05-strings/methods.cs'), 'utf8');
      assert.ok(methodsCode.includes('Substring(7, 2)'));
      // 始めの位置も長さもそれぞれ文字の数より小さいが、そこから 2 文字は残っていない
      await runInPlayground(methods, methodsCode.replace('Substring(7, 2)', 'Substring(14, 2)'));
      const rangeGuide = guideIn(methods, 'System.ArgumentOutOfRangeException');
      const rangeLine = methodsCode.split('\n').findIndex((line) => line.includes('Substring(7, 2)')) + 1;
      await rangeGuide.getByText(stoppedAtText(rangeLine), { exact: true }).waitFor();
      await rangeGuide.locator('summary').click();
      const rangeChecks = await rangeGuide.locator('details li').allTextContents();
      assert.equal(rangeChecks.length, 2, rangeChecks.join(' / '));
      assert.ok(rangeChecks.some((text) => text.includes('Substring') && text.includes('始めの位置') && text.includes('長さ')
        && text.includes('残って')), rangeChecks.join(' / '));
      assert.ok(!rangeChecks.some((text) => text.includes('[ ]')), rangeChecks.join(' / '));
      assert.equal((await rangeGuide.locator('details a').textContent()).trim(), 'このページの「よく使うメソッド」へ移る');

      // 「型変換」のページ: 書式のつづりの誤りは「文字列」の書式へ、int.Parse の誤りはこのページの見出しへ送る
      await page.goto(site.url + 'get-started/07-type-conversion/', { waitUntil: 'networkidle' });
      const conversion = page.locator('learn-code:not([data-exercise-id])').first();
      await runInPlayground(conversion, 'int number = 42;\nConsole.WriteLine($"{number:Q}");');
      const specifier = guideIn(conversion, 'System.FormatException');
      await specifier.waitFor();
      await specifier.locator('summary').click();
      const specifierLink = specifier.locator('details a');
      assert.equal((await specifierLink.textContent()).trim(), '「文字列」のページを開く');
      assert.ok((await specifierLink.getAttribute('href')).endsWith('/get-started/05-strings/'));
      await runInPlayground(conversion, 'int count = int.Parse("abc");');
      const parse = guideIn(conversion, 'System.FormatException');
      await parse.waitFor();
      await parse.locator('summary').click();
      assert.equal((await parse.locator('details a').textContent()).trim(), 'このページの「文字列を数値に変える」へ移る');
      assert.deepEqual(errors, []);
      results.push({ width, theme, ok: true });
      console.log(`成功 エラーの補足の画面 ${width}px ${theme}`);
    } catch (error) {
      results.push({ width, theme, ok: false });
      failures.push({ file: `エラーの補足の画面 ${width}px ${theme}`, kind: '画面の検査', details: error.message });
    } finally {
      await page?.close();
    }
  }
  return results;
}

/**
 * 学ぶページの検査: 学ぶページになっている各ページで、そのページを学ぶページにする補足の見本をみな動かし、
 * リンクが本物の HTML にある `section` の見出しへ移ることを確かめる。
 * 次に見出しの位置のデータを消して開き直し、補足の文と問いは残ってリンクだけが消えることを確かめる。
 * ページごとの結果を返す。
 */
async function checkGuideLearnPages(browser, site, failures) {
  const results = [];
  // later の学ぶページも含め、そのページで補足が指す見出し(読む順でそのページに着いていれば later の見出し)。
  // 例外の文で選ぶ候補(message 付き)は、その文が出る見本で確かめる
  const links = errorGuide.flatMap((entry) => learnCandidates(entry).map((candidate) =>
    ({ ...entry, learn: candidate.learn, section: candidate.section, sample: candidate.sample ?? entry.sample })));
  for (const learn of new Set(links.map((entry) => entry.learn))) {
    const entries = links.filter((entry) => entry.learn === learn);
    let page;
    try {
      page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(site.url + learn + '/', { waitUntil: 'networkidle' });
      const playground = page.locator('learn-code:not([data-exercise-id])').first();
      for (const { id, sample, section } of entries) {
        await runInPlayground(playground, sample);
        const guide = guideIn(playground, id);
        await guide.waitFor();
        const link = guide.locator('details a');
        assert.equal(await link.count(), 1, `${id} にリンクがありません`);
        assert.equal((await link.textContent()).trim(), `このページの「${section}」へ移る`, id);
        const href = await link.getAttribute('href');
        assert.ok(href?.startsWith('#'), `${id}: ページ内のリンクではありません(${href})`);
        const heading = await page.evaluate((anchor) => {
          const element = document.getElementById(anchor);
          return element && { tag: element.tagName, text: element.textContent.trim() };
        }, href.slice(1));
        assert.ok(heading, `${id}: ${href} の見出しが HTML にありません`);
        assert.match(heading.tag, /^H[23]$/, `${id}: ${href} は見出しではありません(${heading.tag})`);
        assert.equal(heading.text, section, `${id}: ${href} の見出しの文字`);
      }

      // 見出しの位置のデータが欠けたら、リンクだけを出さない
      await page.goto(site.url + learn + '/', { waitUntil: 'networkidle' });
      await page.evaluate(() => {
        const script = document.querySelector('script[data-error-guide]');
        const data = JSON.parse(script.textContent);
        data.anchors = {};
        script.textContent = JSON.stringify(data);
      });
      const [{ id, sample, means }] = entries;
      const stripped = page.locator('learn-code:not([data-exercise-id])').first();
      await runInPlayground(stripped, sample);
      const guide = guideIn(stripped, id);
      await guide.waitFor();
      assert.equal((await guide.locator(':scope > p').first().textContent()).trim(), means.replaceAll('`', ''), id);
      assert.ok(await guide.locator('details li').count() >= 1, `${id}: 見出しが無いと問いまで消えました`);
      assert.equal(await guide.locator('details a').count(), 0, `${id}: 見出しが無いのにリンクが出ました`);
      assert.deepEqual(errors, []);
      results.push({ learn, ok: true });
      console.log(`成功 学ぶページの見出し ${learn}(${entries.map((entry) => entry.id).join('・')})`);
    } catch (error) {
      results.push({ learn, ok: false });
      failures.push({ file: `学ぶページの見出し ${learn}`, kind: '画面の検査', details: error.message });
    } finally {
      await page?.close();
    }
  }
  return results;
}

/**
 * 一覧のページ(reference/errors)の検査。結果は 3 組(載っている中身・リンク・検索)を返す。
 * 1. 表のすべてが 1 回ずつ、英語の文・日本語の 1 文・前提なしの問い・学ぶページへのリンクと一緒に載っている。
 * 2. 学ぶページへのリンクが、本物のページの `section` の見出しへ着く。
 * 3. サイトの検索(Pagefind)で、番号と英語の文から一覧のページの、その番号の見出しが見つかる。
 *    英語の文は、表の形(`…` を外す)と、本物のランナーが返した文(`realMessages`)の両方で探す。
 *    本物の文は `'` で挟まれた名前や値を消した形で必ず見つかること。そのまま貼った形は、見つかるかを記録だけする
 *    (検索はすべての言葉を含むページを探すので、`'abc'` のような値の入った文は一覧のページに合わない)。
 * 4. スマホの目次の押せる所が 48px 以上(320・375px、明暗)で、見出しが H1 → H2 → H3 の順に並ぶ。
 */
async function checkGuideListPage(browser, site, failures, realMessages = []) {
  const results = [];
  const rows = Object.values(errorGuideList()).flat();
  const plain = (text) => text.replaceAll('`', '');
  const pageErrors = [];
  let page;
  const step = async (name, run) => {
    try {
      await run();
      results.push({ name, ok: true });
      console.log(`成功 エラーの一覧の${name}`);
    } catch (error) {
      results.push({ name, ok: false });
      failures.push({ file: `エラーの一覧の${name}`, kind: '画面の検査', details: error.message });
    }
  };
  try {
    page = await browser.newPage({ viewport: { width: 375, height: 667 } });
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.goto(site.url + 'reference/errors/', { waitUntil: 'networkidle' });

    await step(`中身(${rows.length} 件)`, async () => {
      assert.equal(await page.locator('[data-error-entry]').count(), errorGuide.length, '載っている件数');
      for (const { id, anchor, messages, means, checks } of rows) {
        const entry = page.locator(`[data-error-entry="${id}"]`);
        assert.equal(await entry.count(), 1, id);
        assert.equal((await entry.locator(`h3#${anchor}`).textContent())?.trim(), id, `${id} の見出し`);
        // 画面に出うる英語の文(表の english と later の message)が、すべて載っている
        const shown = (await entry.locator('.error-reading-english').allTextContents()).map((text) => text.trim());
        assert.equal(shown.length, messages.length, `${id} の英語の文の数`);
        messages.forEach((message, at) => assert.ok(shown[at].endsWith(message), `${id} の英語の文: ${shown[at]}`));
        assert.equal((await entry.locator('[data-error-means]').textContent()).trim(), plain(means), `${id} の日本語の 1 文`);
        assert.deepEqual((await entry.locator('li').allTextContents()).map((text) => text.trim()), checks.map(plain), `${id} の問い`);
        assert.equal(await entry.locator('a[data-error-learn]').count(), 1, `${id} の学ぶページ`);
        // 目次から番号の見出しへ飛べる(スマホの目次)
        assert.equal(await page.locator(`mobile-starlight-toc a[href="#${anchor}"]`).count(), 1, `${id} が目次にありません`);
      }
      assert.deepEqual(pageErrors, []);
    });

    await step('学ぶページへのリンク', async () => {
      const links = [];
      for (const { id, section } of rows) {
        const href = await page.locator(`[data-error-entry="${id}"] a[data-error-learn]`).getAttribute('href');
        links.push({ id, section, url: new URL(href, page.url()) });
      }
      const target = await browser.newPage();
      try {
        // 同じページの見出しだけが違うリンクは、開き直さずに読む(ページ内の移動では応答が返らないため)
        let opened;
        for (const { id, section, url } of links.sort((a, b) => a.url.pathname.localeCompare(b.url.pathname))) {
          if (opened !== url.pathname) {
            const response = await target.goto(url.origin + url.pathname, { waitUntil: 'domcontentloaded' });
            assert.ok(response?.ok(), `${id}: ${url.pathname} を開けません(${response?.status()})`);
            opened = url.pathname;
          }
          assert.ok(url.hash, `${id}: 見出しへのリンクではありません(${url.href})`);
          const heading = await target.evaluate((anchor) => {
            const element = document.getElementById(anchor);
            return element && { tag: element.tagName, text: element.textContent.trim() };
          }, decodeURIComponent(url.hash.slice(1)));
          assert.ok(heading, `${id}: ${url.href} の見出しがありません`);
          assert.match(heading.tag, /^H[23]$/, `${id}: ${url.hash} は見出しではありません(${heading.tag})`);
          assert.equal(heading.text, section, `${id}: ${url.hash} の見出しの文字`);
        }
      } finally {
        await target.close();
      }
    });

    await step('検索(番号と英語の文)', async () => {
      // 英語の文の `…` は名前などが入る所なので、検索の言葉からは外す
      const anchors = new Map(rows.map(({ id, anchor }) => [id, anchor]));
      const queries = [
        ...rows.flatMap(({ id, anchor, messages }) => [
          { query: id, anchor, top: 5 },
          ...messages.map((message) => ({ query: message.replaceAll('…', ' '), anchor })),
        ]),
        // 本物の文から、`'` で挟まれた名前や値を消した形
        ...realMessages.map(({ id, message }) => ({ query: withoutValues(message), anchor: anchors.get(id), real: true })),
        // 導入の例と同じ、決まった所だけの言葉
        ...realMessages.flatMap(({ id, query }) => query ? [{ query, anchor: anchors.get(id) }] : []),
      ];
      const expected = errorGuide.length + errorGuide.reduce((sum, { later = [], alsoShown = [] }) =>
        sum + later.filter(({ message }) => message !== undefined).length + alsoShown.length, 0) + searchSamples.length;
      assert.equal(realMessages.length, expected, '本物の英語の文が足りません(見本の実行に失敗)');
      // 名前や値も入ったまま貼った形(記録だけ)
      const pasted = realMessages.filter(({ message }) => withoutValues(message) !== message.trim())
        .map(({ id, message }) => ({ query: message, anchor: anchors.get(id), optional: true }));
      queries.push(...pasted);
      const found = await page.evaluate(async (queries) => {
        const pagefind = await import('/csharp-learn-ja/pagefind/pagefind.js');
        const out = [];
        for (const { query } of queries) {
          const { results } = await pagefind.search(query);
          const data = await Promise.all(results.map((result) => result.data()));
          const rank = data.findIndex(({ url }) => url.endsWith('/reference/errors/'));
          out.push({ rank, anchors: rank < 0 ? [] : data[rank].sub_results.map(({ url }) => url.split('#')[1] ?? '') });
        }
        return out;
      }, queries);
      const missing = queries.flatMap(({ query, anchor, top, optional }, index) => {
        if (optional) return [];
        const { rank, anchors } = found[index];
        if (rank < 0) return [`「${query}」で一覧のページが見つかりません`];
        if (top !== undefined && rank >= top) return [`「${query}」で一覧のページが ${rank + 1} 番目です`];
        if (!anchors.includes(anchor)) return [`「${query}」で #${anchor} の見出しが出ません`];
        return [];
      });
      assert.deepEqual(missing, []);
      const required = queries.filter(({ optional }) => !optional);
      console.log(`  検索 ${required.length} 語(うち本物の文から名前・値・数を消した形 ${required.filter(({ real }) => real).length} 語)で一覧のページの見出しが見つかりました`);
      queries.forEach(({ query, optional }, index) => {
        if (optional) console.log(`  値の入ったまま貼った形: ${found[index].rank < 0 ? '見つからない' : `${found[index].rank + 1} 番目`} 「${query}」`);
      });
    });

    await step('スマホの目次(48px・今いる所の印)と見出しの順', async () => {
      // 目次の作りはどのページも同じなので、ほかのページ(最初の授業)でも印と大きさを確かめる
      const screens = [
        ...['light', 'dark'].flatMap((theme) => [320, 375].map((width) => ({ route: 'reference/errors/', theme, width }))),
        { route: 'get-started/03-hello-world/', theme: 'light', width: 375 },
      ];
      for (const { route, theme, width } of screens) {
        {
          const screen = await browser.newPage({ viewport: { width, height: 667 }, colorScheme: theme, hasTouch: true });
          try {
            await screen.addInitScript((value) => localStorage.setItem('starlight-theme', value), theme);
            await screen.goto(site.url + route, { waitUntil: 'networkidle' });
            const where = `${route} ${width}px ${theme}`;
            await screen.locator('mobile-starlight-toc summary').click();
            const links = screen.locator('mobile-starlight-toc nav a');
            await links.first().waitFor();
            const boxes = await links.evaluateAll((items) => items.map((item) => {
              const box = item.getBoundingClientRect();
              return { text: item.textContent.trim(), width: box.width, height: box.height };
            }));
            if (route === 'reference/errors/') assert.ok(boxes.length >= rows.length + 3, `${where}: 目次のリンクが足りません(${boxes.length})`);
            const small = boxes.filter(({ width, height }) => width < 48 || height < 48);
            assert.deepEqual(small, [], `${where}: 目次で 48px に足りないリンク`);
            // 今いる所の印(リンクの ::after)が、48px にしても潰れずに見える
            await screen.locator('mobile-starlight-toc nav a[aria-current="true"]').waitFor();
            const mark = await screen.evaluate(() => {
              const style = getComputedStyle(document.querySelector('mobile-starlight-toc nav a[aria-current="true"]'), '::after');
              return { width: parseFloat(style.width) || 0, height: parseFloat(style.height) || 0 };
            });
            assert.ok(mark.width > 0 && mark.height > 0, `${where}: 今いる所の印の大きさが ${mark.width}×${mark.height}px です`);
            const overflow = await screen.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
            assert.ok(overflow <= 1, `${where}: ページが横に ${overflow}px はみ出します`);
            // 本文の見出しは、ページの題名(H1)から 1 段ずつ下がる
            const levels = await screen.evaluate(() => [...document.querySelectorAll('main h1, .sl-markdown-content :is(h2, h3, h4, h5, h6)')]
              .filter((heading) => heading.checkVisibility()).map((heading) => [Number(heading.tagName[1]), heading.textContent.trim()]));
            if (route !== 'reference/errors/') continue;
            assert.equal(levels[0]?.[0], 1, `${where}: 最初の見出しが H1 ではありません`);
            levels.forEach(([level, text], at) => {
              if (at > 0) assert.ok(level <= levels[at - 1][0] + 1, `${where}: 「${text}」(H${level})が H${levels[at - 1][0]} の後に飛んで出ます`);
            });
          } finally {
            await screen.close();
          }
        }
      }
    });
  } catch (error) {
    failures.push({ file: 'エラーの一覧', kind: '画面の検査', details: error.message });
    results.push({ name: 'ページ', ok: false });
  } finally {
    await page?.close();
  }
  return results;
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
    const { real: realMessages, count: sampleCount } = await checkGuideSamples(page, failures);
    // --error-guide では、エラーの補足の見本と画面だけを確かめる
    if (guideOnly) jobs.length = 0;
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
    // 画面の検査は、実行した組(テーマごと)だけを数える。失敗した組は failures にも入る
    const screenResults = await checkGuideScreen(browser, site, failures);
    const learnResults = await checkGuideLearnPages(browser, site, failures);
    const listResults = await checkGuideListPage(browser, site, failures, realMessages);
    const total = jobs.length + sampleCount + screenResults.length + learnResults.length + listResults.length
      + failures.filter((failure) => failure.kind === 'テスト定義エラー').length;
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
