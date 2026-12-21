import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { access, copyFile, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isolatedDotnetEnv } from './exercise-batch.mjs';
import { createPrograms, hasFileDirective, readVariants } from './verify-code.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));

/** 答案と一時フォルダーを置く、テスト専用の場所。テストが終わると、丸ごと消す。 */
async function makeDirectory(t) {
  const directory = await mkdtemp(path.join(tmpdir(), 'verify-code-test-'));
  t.after(() => rm(directory, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }));
  await copyFile(path.join(root, 'global.json'), path.join(directory, 'global.json'));
  return directory;
}

function execute(command, args, cwd = root, extraEnv = {}) {
  return new Promise((resolve) => {
    execFile(command, args, { cwd, env: { ...process.env, ...extraEnv } }, (error, stdout, stderr) => resolve({ code: error?.code ?? 0, stdout, stderr }));
  });
}

test('#! で始まるか、#: の行があるファイルだけを見分ける', () => {
  for (const source of ['#:property AllowUnsafeBlocks=true\n', '// 説明\r\n#:package A@1.0.0\r\n', '\uFEFF  #:sdk A\n',
    ...['\r', '\u0085', '\u2028', '\u2029'].map((newline) => `// 説明${newline}${newline} #:sdk A`),
    '#!/usr/bin/env dotnet\n', '\uFEFF#!/usr/bin/env dotnet\n']) {
    assert.equal(hasFileDirective(source), true, source);
  }
  for (const source of ['', '#if DEBUG\n#endif\n', '// #:property A=B\n', 'Console.Write("#:property");\n',
    '// #!/usr/bin/env dotnet\n', 'Console.Write(1);\n#!/usr/bin/env dotnet\n']) {
    assert.equal(hasFileDirective(source), false, source);
  }
});

test('ふつうの .cs はまとめてコンパイルし、#: のあるファイルとないファイルは dotnet build に任せる', async (t) => {
  const directory = await makeDirectory(t);
  const extraEnv = isolatedDotnetEnv(directory); // dotnet の記録も、テストの後に残さない。
  const write = async (name, source) => {
    const file = path.join(directory, name);
    await writeFile(file, source);
    return file;
  };
  const unsafe = 'unsafe { int a = 5; int* p = &a; Console.Write(*p); }\n';
  const plain = await write('plain.cs', '\uFEFFConsole.Write("実行");\n');
  const broken = await write('broken.starter.cs', '\nint a = "文字";\n');
  const unsafeOnly = await write('unsafe.cs', unsafe);
  const directive = await write('directive.local.cs', `#:property AllowUnsafeBlocks=true\n${unsafe}`);
  const missing = path.join(directory, 'missing.cs');

  const programs = await createPrograms([plain, broken, unsafeOnly, directive, missing], { cacheDir: directory, extraEnv });
  try {
    assert.equal(programs.batched, 3);
    await programs.compile();
    assert.equal(path.dirname(programs.directory), directory);

    const built = await programs.build(plain);
    assert.deepEqual([built.ok, built.log, built.runArgs.length], [true, '', 1]);
    assert.equal((await execute('dotnet', built.runArgs, directory)).stdout, '実行');

    const failed = await programs.build(broken);
    assert.equal(failed.ok, false);
    assert.ok(failed.log.startsWith(`${broken}(2,9): error CS0029: `), failed.log);

    // #: で許した設定が、ほかのファイルに広がらない。
    assert.match((await programs.build(unsafeOnly)).log, /error CS0227/);
    const native = await programs.build(directive);
    assert.equal(native.ok, true, native.log);
    assert.deepEqual(native.runArgs, ['run', '--file', directive, '--no-build', '--no-launch-profile']);
    assert.equal((await execute('dotnet', native.runArgs, directory, extraEnv)).stdout, '5');
    const records = await readdir(path.join(directory, 'dotnet/runfile'));
    assert.ok(records.some((name) => name.startsWith('directive.local-')), records.join());

    assert.equal((await programs.build(missing)).ok, false);
  } finally {
    await programs.cleanup();
  }
  await assert.rejects(access(programs.directory), { code: 'ENOENT' });
});

test('#! で始まるファイルは dotnet build に任せる。どちらでも、プログラムに付く属性は同じ', async (t) => {
  const directory = await makeDirectory(t);
  const extraEnv = isolatedDotnetEnv(directory);
  const source = `var attributes = System.Reflection.Assembly.GetExecutingAssembly().GetCustomAttributesData();
Console.Write(string.Join("\\n", attributes.Select(attribute => attribute.ToString()).Order(StringComparer.Ordinal)));
`;
  // 属性にはファイル名が入るので、別のフォルダーに同じ名前で置く。
  const files = await Promise.all(['', '#!/usr/bin/env dotnet\n', '\uFEFF#!/usr/bin/env dotnet\n'].map(async (start, index) => {
    const file = path.join(directory, String(index), 'attributes.local.cs');
    await mkdir(path.dirname(file));
    await writeFile(file, start + source);
    return file;
  }));
  const programs = await createPrograms(files, { cacheDir: directory, extraEnv });
  try {
    assert.equal(programs.batched, 1);
    await programs.compile();
    const outputs = [];
    for (const [index, file] of files.entries()) {
      const { ok, log, runArgs } = await programs.build(file);
      assert.equal(ok, true, log);
      assert.equal(runArgs[0] === 'run', index > 0);
      outputs.push((await execute('dotnet', runArgs, directory, extraEnv)).stdout);
    }
    assert.match(outputs[0], /AssemblyTitleAttribute\("attributes\.local"\)/);
    assert.match(outputs[0], /TargetFrameworkAttribute\("\.NETCoreApp,Version=v10\.0"/);
    assert.equal(outputs[1], outputs[0]);
    assert.equal(outputs[2], outputs[0]);
  } finally {
    await programs.cleanup();
  }
});

test('variants.json があれば、解答と初期コードを動かし方ごとに #define を足してコンパイルする', async (t) => {
  const directory = await makeDirectory(t);
  const source = '#if TRIAL\nConsole.Write("お試し");\n#else\nConsole.Write("製品");\n#endif\n';
  const solution = path.join(directory, 'ex1.cs');
  const starter = path.join(directory, 'ex1.starter.cs');
  const plain = path.join(directory, 'ex2.cs');
  await writeFile(solution, source);
  await writeFile(starter, source);
  await writeFile(plain, source);
  await writeFile(path.join(directory, 'ex1.variants.json'), '[{ "label": "あり", "define": "TRIAL" }, { "label": "なし" }]');
  assert.deepEqual(await readVariants(starter), [{ label: 'あり', define: 'TRIAL' }, { label: 'なし' }]);
  assert.equal(await readVariants(plain), undefined);
  const programs = await createPrograms([solution, starter, plain], { cacheDir: directory });
  try {
    assert.equal(programs.batched, 3);
    await programs.compile();
    const outputs = [];
    for (const index of [0, 1]) {
      const { ok, log, runArgs } = await programs.buildVariant(solution, index);
      assert.equal(ok, true, log);
      outputs.push((await execute('dotnet', runArgs, directory)).stdout);
    }
    assert.deepEqual(outputs, ['お試し', '製品']);
    assert.equal((await programs.buildVariant(starter, 0)).ok, true);
    assert.equal((await programs.buildVariant(plain, 0)).ok, false);
  } finally {
    await programs.cleanup();
  }
});

test('動かし方ごとのビルドの記録は、#define を足す前の行番号で出す', async (t) => {
  const directory = await makeDirectory(t);
  // 2 行目は、TRIAL があるときだけコンパイルされ、エラーになる
  const solution = path.join(directory, 'ex1.cs');
  await writeFile(solution, '#if TRIAL\nint x = "a";\n#endif\nConsole.Write(1);\n');
  await writeFile(path.join(directory, 'ex1.variants.json'), '[{ "label": "あり", "define": "TRIAL" }, { "label": "なし" }]');
  const programs = await createPrograms([solution], { cacheDir: directory });
  try {
    await programs.compile();
    const trial = await programs.buildVariant(solution, 0);
    assert.equal(trial.ok, false);
    assert.match(trial.log, /ex1\.cs\(2,9\): error CS0029/, trial.log);
    assert.equal((await programs.buildVariant(solution, 1)).ok, true);
  } finally {
    await programs.cleanup();
  }
});

test('まとめてコンパイルするものがなければ、一時フォルダーを作らない', async (t) => {
  const directory = await makeDirectory(t);
  const programs = await createPrograms([path.join(directory, 'a.local.csproj')], { cacheDir: directory });
  await programs.compile();
  assert.deepEqual([programs.batched, programs.directory], [0, undefined]);
  await programs.cleanup();
});

test('コンパイラーを用意できなくても、cleanup で一時フォルダーが消える', async (t) => {
  const directory = await makeDirectory(t);
  await writeFile(path.join(directory, 'global.json'), '{ "sdk": { "version": "99.0.100", "rollForward": "disable" } }');
  const file = path.join(directory, 'plain.cs');
  await writeFile(file, 'Console.Write(1);\n');
  const programs = await createPrograms([file], { cacheDir: directory });
  try {
    await assert.rejects(programs.compile(), /答案をまとめてコンパイルできません/);
    await access(programs.directory);
  } finally {
    await programs.cleanup();
  }
  await assert.rejects(access(programs.directory), { code: 'ENOENT' });
});

test('code/ の外を指定すると、検証を始めずに終了コード 1 で終わる', async () => {
  const { code, stdout, stderr } = await execute(process.execPath, ['tools/verify-code.mjs', 'tools']);
  assert.equal(code, 1);
  assert.equal(stdout, '');
  assert.match(stderr, /検証を開始できません。.*code\/ 配下/);
});
