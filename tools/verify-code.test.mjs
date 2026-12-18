import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { access, copyFile, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPrograms, hasFileDirective } from './verify-code.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));

/** 答案と一時フォルダーを置く、テスト専用の場所。テストが終わると、丸ごと消す。 */
async function makeDirectory(t) {
  const directory = await mkdtemp(path.join(tmpdir(), 'verify-code-test-'));
  t.after(() => rm(directory, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }));
  await copyFile(path.join(root, 'global.json'), path.join(directory, 'global.json'));
  return directory;
}

function execute(command, args, cwd = root) {
  return new Promise((resolve) => {
    execFile(command, args, { cwd }, (error, stdout, stderr) => resolve({ code: error?.code ?? 0, stdout, stderr }));
  });
}

test('#: の行があるファイルだけを見分ける', () => {
  for (const source of ['#:property AllowUnsafeBlocks=true\n', '// 説明\r\n#:package A@1.0.0\r\n', '\uFEFF  #:sdk A\n']) {
    assert.equal(hasFileDirective(source), true, source);
  }
  for (const source of ['', '#if DEBUG\n#endif\n', '// #:property A=B\n', 'Console.Write("#:property");\n']) {
    assert.equal(hasFileDirective(source), false, source);
  }
});

test('ふつうの .cs はまとめてコンパイルし、#: のあるファイルとないファイルは dotnet build に任せる', async (t) => {
  const directory = await makeDirectory(t);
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

  const programs = await createPrograms([plain, broken, unsafeOnly, directive, missing], { cacheDir: directory });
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
    assert.equal((await execute('dotnet', native.runArgs, directory)).stdout, '5');

    assert.equal((await programs.build(missing)).ok, false);
  } finally {
    await programs.cleanup();
  }
  await assert.rejects(access(programs.directory), { code: 'ENOENT' });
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
