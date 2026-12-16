// Unity の回の演習(`code/unity/**/exN.*`)を実際に動かし、間違った答えが必ず不合格になることを確かめる。
// 演習を足す手順は docs/STYLE.md の「Unity の回の演習」。このファイルに演習ごとの追記は要らない。
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createProcessor } from '@mdx-js/mdx';
import remarkFrontmatter from 'remark-frontmatter';
import { gradeOutput, normalizeOutput } from '../src/lib/grading.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
// 答案を決まった場所に書くと、2 回目からは前回のビルドが使われて速い。
const workspace = path.join(root, 'node_modules/.cache/unity-exercises');
const concurrency = Math.min(availableParallelism(), 8);

async function filesIn(directory, pattern) {
  const entries = await readdir(path.join(root, directory), { recursive: true });
  return entries.map((file) => `${directory}/${file.split(path.sep).join('/')}`)
    .filter((file) => pattern.test(file)).sort();
}

function dotnet(args) {
  return new Promise((resolve) => {
    execFile('dotnet', args, {
      cwd: workspace,
      env: {
        ...process.env,
        DOTNET_SYSTEM_GLOBALIZATION_INVARIANT: '1',
        DOTNET_NOLOGO: '1',
        DOTNET_CLI_TELEMETRY_OPTOUT: '1',
      },
      timeout: 120_000,
      windowsHide: true,
    }, (error, stdout, stderr) => {
      resolve({ ok: !error, timedOut: Boolean(error?.killed), stdout, log: stdout + stderr });
    });
  });
}

// ビルドと実行を分け、コンパイラの警告がプログラムの出力に混ざらないようにする。
async function run(file) {
  const build = await dotnet(['build', file, '--nologo', '--verbosity', 'quiet']);
  if (!build.ok) return { ...build, stdout: '' };
  return dotnet(['run', '--file', file, '--no-build', '--no-launch-profile']);
}

async function runSource(exercise, name, source) {
  const file = path.join(workspace, exercise.replace('code/unity/', ''), `${name}.cs`);
  await mkdir(path.dirname(file), { recursive: true });
  const current = await readFile(file, 'utf8').catch(() => undefined);
  if (current !== source) await writeFile(file, source, 'utf8');
  return run(file);
}

/** 解答の決まった場所だけを置き換えて、間違った答案を作る。 */
function applyMistake(solution, replace) {
  const edits = Object.entries(replace).map(([from, to]) => {
    const start = solution.indexOf(from);
    assert.notEqual(start, -1, `解答に「${from}」がありません。`);
    assert.equal(solution.indexOf(from, start + 1), -1,
      `解答に「${from}」が 2 か所以上あります。前後の文字も含めて 1 か所に決めてください。`);
    return { start, end: start + from.length, to };
  }).sort((a, b) => a.start - b.start);
  let source = '';
  let cursor = 0;
  for (const { start, end, to } of edits) {
    assert.ok(start >= cursor, '置き換える場所が重なっています。');
    source += solution.slice(cursor, start) + to;
    cursor = end;
  }
  return source + solution.slice(cursor);
}

/** 小数点が「,」、負の符号が「~」の環境を、プログラムの先頭で作る。 */
function withForeignCulture(source) {
  const usings = source.match(/^(?:using [^\n;]+;\n)+/)?.[0] ?? '';
  return `${usings}var foreignCulture = (System.Globalization.CultureInfo)
    System.Globalization.CultureInfo.InvariantCulture.Clone();
foreignCulture.NumberFormat.NumberDecimalSeparator = ",";
foreignCulture.NumberFormat.NegativeSign = "~";
System.Globalization.CultureInfo.CurrentCulture = foreignCulture;
${source.slice(usings.length)}`;
}

const numbers = (output) => output.match(/(?<![\d.])-?\d+(?:\.\d+)?/g) ?? [];

/** 別の正しい書き方や別の環境で、最後の桁や符号が変わりうる値を返す。 */
function unstableNumbers(output, preciseOutput) {
  const shown = numbers(output);
  const precise = numbers(preciseOutput);
  assert.equal(precise.length, shown.length, '桁を増やすと、数の個数が変わりました。');
  return shown.filter((text, index) => {
    if (text === precise[index]) return false;
    const scaled = Math.abs(Number(precise[index])) * 10 ** (text.split('.')[1]?.length ?? 0);
    const nearTie = Math.abs(scaled % 1 - 0.5) < 0.01;
    const nearZero = scaled < 0.01 && /[1-9]/.test(precise[index]);
    return nearTie || nearZero || /^-0(?:\.0+)?$/.test(text);
  });
}

/** 幅 320px の画面でも、「期待される出力」を横に動かさずに読める長さ。 */
const maxOutputWidth = 26;
const displayWidth = (line) => [...line].reduce((width, character) => width + (character > '\u00ff' ? 2 : 1), 0);

const solutions = await filesIn('code/unity', /\/ex\d+\.cs$/);
await mkdir(workspace, { recursive: true });

test('間違った答案は、解答のちょうど 1 か所ずつを置き換えて作る', () => {
  assert.equal(applyMistake('a + b * c', { a: 'b', b: 'a' }), 'b + a * c');
  assert.throws(() => applyMistake('a + a', { a: 'b' }), /2 か所以上/);
  assert.throws(() => applyMistake('a + b', { c: 'd' }), /ありません/);
  assert.throws(() => applyMistake('a + b', { 'a +': '', '+ b': '' }), /重なって/);
});

test('丸めの境目と、0 のすぐ近くの値を見分ける', () => {
  assert.deepEqual(unstableNumbers('3 番: 0.38 -0.71', '3 番: 0.375000000 -0.707106769'), ['0.38']);
  assert.deepEqual(unstableNumbers('-0.00 0.00 0.00', '-0.000000044 0.000000044 0.000000000'), ['-0.00', '0.00']);
  assert.deepEqual(unstableNumbers('-120 0.375', '-120.000000000 0.375000000'), []);
});

describe('Unity の演習を動かして採点する', { concurrency }, () => {
  for (const solutionFile of solutions) {
    const exercise = solutionFile.replace(/\.cs$/, '');
    const read = (extension) => readFile(path.join(root, exercise + extension), 'utf8');

    test(`${exercise}: 初期コードは動くが不合格`, async () => {
      assert.match(await read('.starter.cs'), /\/\/ TODO: /, '書く場所を // TODO: で示してください。');
      const result = await run(path.join(root, `${exercise}.starter.cs`));
      assert.ok(result.ok, result.log);
      assert.equal(gradeOutput(await read('.out'), result.stdout).correct, false, '何も書かずに合格します。');
    });

    test(`${exercise}: 解答は、小数点の書き方が違う環境でも合格`, async () => {
      const [source, expected] = await Promise.all([read('.cs'), read('.out')]);
      assert.doesNotMatch(source, /TODO/);
      assert.doesNotMatch(expected, /NaN|Infinity|∞/);
      const tooLong = expected.split('\n').filter((line) => displayWidth(line) > maxOutputWidth);
      assert.deepEqual(tooLong, [], `出力の 1 行は、全角を 2 と数えて ${maxOutputWidth} までにしてください。`);
      const result = await runSource(exercise, 'culture', withForeignCulture(source));
      assert.ok(result.ok, result.log);
      assert.equal(normalizeOutput(result.stdout), normalizeOutput(expected),
        '小数は FormattableString.Invariant で表示してください。');
    });

    test(`${exercise}: 表示する値が、丸めの境目や 0 のすぐ近くでない`, async () => {
      const [source, expected] = await Promise.all([read('.cs'), read('.out')]);
      const precise = source.replace(/(\{[^{}"]+):F\d+\}/g, '$1:F9}');
      if (precise === source) return;
      const result = await runSource(exercise, 'precise', precise);
      assert.ok(result.ok, result.log);
      assert.deepEqual(unstableNumbers(expected, result.stdout), [],
        '入力か桁数を変えてください。正しい答えでも、書き方や環境の違いで表示が変わります。');
    });

    test(`${exercise}: よくある間違いは不合格`, async (t) => {
      const [source, expected, data] = await Promise.all([read('.cs'), read('.out'), read('.mistakes.json')]);
      const mistakes = JSON.parse(data);
      assert.ok(mistakes.length >= 2, 'よくある間違いを 2 つ以上書いてください。');
      for (const [index, { name, replace }] of mistakes.entries()) {
        await t.test(name, async () => {
          const result = await runSource(exercise, `mistake-${index + 1}`, applyMistake(source, replace));
          assert.doesNotMatch(result.log, /error CS\d+/, 'コンパイルできない答えでは、採点を確かめられません。');
          assert.equal(result.timedOut, false, '終わらない答えです。');
          // 途中で止まった答え(範囲外の番号など)は、画面でも合格にならない。
          assert.equal(result.ok && gradeOutput(expected, result.stdout).correct, false,
            'この間違いでも合格します。違いが出力に表れる入力を選んでください。');
          if (!result.ok) assert.match(result.log, /Unhandled exception/, result.log);
        });
      }
    });
  }
});

test('演習のある Unity の回は 2 問で、問題文の出力が採点と同じ', async () => {
  const processor = createProcessor({ remarkPlugins: [remarkFrontmatter] });
  const used = [];
  for (const page of await filesIn('src/content/docs/unity', /\.mdx$/)) {
    const exercises = [];
    const visit = (node) => {
      if (node.name === 'Exercise') exercises.push(node);
      for (const child of node.children ?? []) visit(child);
    };
    visit(processor.parse(await readFile(path.join(root, page), 'utf8')));
    if (!exercises.length) continue;
    assert.equal(exercises.length, 2, `${page}: 演習は 2 問にしてください。`);

    const [course, lesson] = page.replace('src/content/docs/unity/', '').replace('.mdx', '').split('/');
    for (const [index, node] of exercises.entries()) {
      const attributes = Object.fromEntries(node.attributes.map((item) => [item.name, item.value]));
      const stem = `unity/${course}/${lesson}/ex${index + 1}`;
      const id = `unity-${course}-${lesson.slice(0, 2)}-ex${index + 1}`;
      assert.equal(attributes.id, id, page);
      assert.equal(attributes.starter, `${stem}.starter.cs`, page);
      assert.equal(attributes.solution, `${stem}.cs`, page);
      const hints = attributes.hints?.data?.estree?.body?.[0]?.expression?.elements;
      assert.equal(hints?.length, 2, `${page}: ${id} のヒントは 2 つにしてください。`);
      const output = node.children.filter((child) => child.type === 'code' && child.lang === 'text').at(-1)?.value;
      const expected = await readFile(path.join(root, 'code', `${stem}.out`), 'utf8');
      assert.equal(normalizeOutput(output ?? ''), normalizeOutput(expected),
        `${page}: ${id} の「期待される出力」が .out と違います。`);
      used.push(`code/${stem}.cs`);
    }
  }
  assert.deepEqual(used.sort(), solutions, 'ページに出ていない演習があります。');
  // ページと答案をまとめて消しても、上の突き合わせは通る。全回に演習があるシリーズは数を固定して気付けるようにする。
  const basics = used.filter((file) => file.startsWith('code/unity/basics/'));
  assert.equal(new Set(basics.map((file) => path.posix.dirname(file))).size, 7,
    'unity/basics は、7 回すべてに演習が要ります。');
  assert.equal(basics.length, 14, 'unity/basics の演習は、14 問です。');
  const prototypes = used.filter((file) => file.startsWith('code/unity/prototypes/'));
  assert.equal(new Set(prototypes.map((file) => path.posix.dirname(file))).size, 7,
    'unity/prototypes は、7 回すべてに演習が要ります。');
  assert.equal(prototypes.length, 14, 'unity/prototypes の演習は、14 問です。');
  const towerDefense = used.filter((file) => file.startsWith('code/unity/tower-defense/'));
  assert.equal(new Set(towerDefense.map((file) => path.posix.dirname(file))).size, 6,
    'unity/tower-defense は、6 回すべてに演習が要ります。');
  assert.equal(towerDefense.length, 12, 'unity/tower-defense の演習は、12 問です。');
});
