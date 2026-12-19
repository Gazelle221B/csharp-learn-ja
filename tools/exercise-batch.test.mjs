import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { access, copyFile, lutimes, mkdir, mkdtemp, rm, symlink, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { createExerciseBatch, mapConcurrently } from './exercise-batch.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));

/** 共有の `node_modules/.cache` に触らないように、テスト専用の置き場所を作る。テストが終わると、丸ごと消す。 */
async function makeCacheDir(t) {
  const directory = await mkdtemp(path.join(tmpdir(), 'exercise-batch-test-'));
  t.after(() => rm(directory, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }));
  await copyFile(path.join(root, 'global.json'), path.join(directory, 'global.json')); // リポジトリの外でも、同じ SDK を使う。
  return directory;
}

describe('答案をまとめてコンパイルして動かす', () => {
  const batch = createExerciseBatch('self-test');
  before(() => batch.compile());
  after(() => batch.cleanup());

  const hello = batch.add('Console.WriteLine("こんにちは");\nConsole.Error.WriteLine("注意");\n');
  const echo = batch.add(async () => 'Console.Write($"[{Console.In.ReadToEnd()}]");\n');
  const files = batch.add('Console.Write(File.Exists("memo"));\nFile.WriteAllText("memo", "");\n');
  const modern = batch.add(`Console.Write("abc".Twice);
static class Extensions
{
    extension(string text)
    {
        public string Twice => text + text;
    }
}
`);
  const bodyErrors = batch.add('int a = "文字";\n\nint b = "文字"; Missing();\n');
  const syntaxError = batch.add('class A { }\nint a = "文字";\n');
  const declarationError = batch.add('int a = "文字";\nclass A { Missing field; }\n');
  const noMain = batch.add('class A { }\n');
  const crash = batch.add('Console.WriteLine("途中");\nthrow new InvalidOperationException("壊れた");\n');
  const endless = batch.add('Console.WriteLine("始め");\nThread.Sleep(Timeout.Infinite);\n');
  // Windows のプログラムは SIGTERM で必ず止まるので、受け取って正常に終わるのは Windows 以外だけ。
  const trapping = batch.add(`using System.Runtime.InteropServices;
using var stop = new ManualResetEventSlim();
using var handler = OperatingSystem.IsWindows() ? null : PosixSignalRegistration.Create(PosixSignal.SIGTERM, context =>
{
    context.Cancel = true;
    stop.Set();
});
Console.WriteLine("始め");
stop.Wait();
`);
  const symbols = batch.add(`#if DEBUG && NET10_0 && NET10_0_OR_GREATER && TRACE
Console.Write("記号あり");
#else
Console.Write("記号なし");
#endif
Log();

[System.Diagnostics.Conditional("DEBUG")]
static void Log() => Console.Write("・呼ばれた");
`);
  const ownConsole = batch.add('System.Console.Write(new Console().Name);\nclass Console { public string Name => "自作"; }\n');
  const flood = batch.add('var line = new string(\'a\', 100_000);\nwhile (true) Console.WriteLine(line);\n');
  const broken = batch.add(() => assert.fail('書き換えられません'));
  const errorsOf = async (job) => {
    const { ok, log } = await job.build();
    assert.equal(ok, false);
    return log.trimEnd().split('\n').map((line) => line.match(/^(?:j\d+\.cs(\(\d+,\d+\))|CSC ): error (CS\d{4}): ./)?.slice(1));
  };

  test('標準出力だけを stdout に、標準エラーも合わせて log に入れる', async () => {
    const result = await hello.run();
    assert.equal(result.ok, true);
    assert.equal(result.timedOut, false);
    assert.match(result.stdout, /^こんにちは\r?\n$/);
    assert.match(result.log, /^こんにちは\r?\n注意\r?\n$/);
    assert.deepEqual(await hello.build(), { ok: true, log: '' });
  });

  test('標準入力を渡せる。渡さなければ空', async () => {
    assert.equal((await echo.run({ stdin: '一\n二' })).stdout, '[一\n二]');
    assert.equal((await echo.run()).stdout, '[]');
  });

  test('同じ答案を何度動かしても、前のファイルは残っていない', async () => {
    assert.equal((await files.run()).stdout, 'False');
    assert.equal((await files.run()).stdout, 'False');
  });

  test('C# 14 の extension ブロックを使える', async () => {
    assert.equal((await modern.run()).stdout, 'abcabc');
  });

  test('コンパイルエラーは、場所と番号を dotnet build と同じ形で返す', async () => {
    assert.deepEqual(await errorsOf(bodyErrors), [['(1,9)', 'CS0029'], ['(3,9)', 'CS0029'], ['(3,15)', 'CS0103']]);
    assert.deepEqual(await errorsOf(noMain), [[undefined, 'CS5001']]);
    const result = await bodyErrors.run();
    assert.equal(result.ok, false);
    assert.equal(result.stdout, '');
    assert.match(result.log, /error CS0029/);
  });

  test('dotnet build と同じく、構文・宣言のエラーがあれば、その先は調べない', async () => {
    assert.deepEqual(await errorsOf(syntaxError), [['(2,1)', 'CS8803']]);
    assert.deepEqual(await errorsOf(declarationError), [['(2,11)', 'CS0246']]);
  });

  test('途中で止まったプログラムは、例外の表示を log に残す', async () => {
    const result = await crash.run();
    assert.equal(result.ok, false);
    assert.equal(result.timedOut, false);
    assert.match(result.stdout, /^途中\r?\n$/);
    assert.match(result.log, /Unhandled exception\. System\.InvalidOperationException: 壊れた/);
  });

  test('終わらないプログラムは、時間で止める', async () => {
    const result = await endless.run({ timeout: 3000 });
    assert.equal(result.ok, false);
    assert.equal(result.timedOut, true);
  });

  test('timeout が 0 なら、時間で止めない', async () => {
    const result = await hello.run({ timeout: 0 });
    assert.equal(result.ok, true, result.log);
    assert.equal(result.timedOut, false);
    assert.match(result.stdout, /^こんにちは\r?\n$/);
  });

  test('SIGTERM を受け取って正常に終わろうとするプログラムも、時間切れにする', async () => {
    const result = await trapping.run({ timeout: 5000 });
    assert.match(result.stdout, /^始め\r?\n$/); // 時間切れの前に、SIGTERM を受け取る用意ができている。
    assert.equal(result.ok, false);
    assert.equal(result.timedOut, true);
  });

  test('出力が多すぎるプログラムは止めて、理由を log に残す', async () => {
    const result = await flood.run();
    assert.equal(result.ok, false);
    assert.equal(result.timedOut, false);
    assert.match(result.log.slice(0, 200), /^stdout maxBuffer length exceeded\n/);
  });

  test('dotnet build と同じ記号が #if と Conditional で使える', async () => {
    assert.equal((await symbols.run()).stdout, '記号あり・呼ばれた');
  });

  test('答案が Console という名前の型を作ってもよい', async () => {
    const result = await ownConsole.run();
    assert.equal(result.stdout, '自作', result.log);
  });

  test('答案を作れないときは、その答案を使うテストだけが失敗する', async () => {
    await assert.rejects(broken.build(), /書き換えられません/);
    await assert.rejects(broken.run(), /書き換えられません/);
  });

  test('コンパイルを始めたあとは登録できない', () => {
    assert.throws(() => batch.add(''), /コンパイルを始める前/);
  });
});

test('一時フォルダーはまとまりごとに別で、cleanup で消える', async () => {
  const batches = [createExerciseBatch('self-test'), createExerciseBatch('self-test')];
  await batches[0].cleanup(); // コンパイルの前に呼んでも困らない。
  try {
    const jobs = batches.map((batch, index) => batch.add(`Console.Write(${index});\n`));
    await Promise.all(batches.map((batch) => batch.compile()));
    assert.notEqual(batches[0].directory, batches[1].directory);
    assert.deepEqual(await Promise.all(jobs.map(async (job) => (await job.run()).stdout)), ['0', '1']);
    for (const { directory } of batches) {
      assert.match(path.basename(directory), /^exercise-check-self-test-/);
      assert.equal(path.dirname(directory), path.join(root, 'node_modules/.cache')); // cacheDir を省略したとき。
    }
  } finally {
    await Promise.all(batches.map((batch) => batch.cleanup()));
  }
  for (const { directory } of batches) await assert.rejects(access(directory), { code: 'ENOENT' });
});

/** 答案を動かしている途中で `ending` を実行するスクリプトを、別のプロセスで動かす。 */
function runInterrupted(ending) {
  const script = `
import { existsSync } from 'node:fs';
import path from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { createExerciseBatch } from ${JSON.stringify(new URL('./exercise-batch.mjs', import.meta.url).href)};
const batch = createExerciseBatch('self-test');
const endless = batch.add('File.WriteAllText("started", "");\\nThread.Sleep(Timeout.Infinite);\\n');
await batch.compile();
console.log(batch.directory);
endless.run();
while (!existsSync(path.join(batch.directory, 'j0/run-0/started'))) await setTimeout(20);
${ending}
await setTimeout(60_000);
`;
  return new Promise((resolve) => {
    execFile(process.execPath, ['--input-type=module', '--eval', script], { timeout: 120_000, killSignal: 'SIGKILL' }, (error, stdout, stderr) => {
      resolve({ code: error?.code, signal: error?.signal, directory: stdout.trim(), stderr });
    });
  });
}

test('cleanup を呼ばずに終わっても、動いている答案を止めて一時フォルダーを消す', async () => {
  const [exited, signaled] = await Promise.all([
    runInterrupted('process.exit(7);'),
    // Windows には SIGTERM が届かないので、受け取ったときの処理を直接呼ぶ。
    runInterrupted("if (process.platform === 'win32') process.emit('SIGTERM'); else process.kill(process.pid, 'SIGTERM');"),
  ]);
  assert.equal(exited.code, 7, exited.stderr);
  if (process.platform === 'win32') assert.equal(signaled.code, 1, signaled.stderr);
  else assert.equal(signaled.signal, 'SIGTERM', signaled.stderr);
  for (const { directory } of [exited, signaled]) {
    assert.match(path.basename(directory), /^exercise-check-self-test-/);
    await assert.rejects(access(directory), { code: 'ENOENT' });
  }
});

test('artifact の .dll は、cleanup を呼ぶまで、好きなフォルダーから dotnet だけで動かせる', async (t) => {
  const cacheDir = await makeCacheDir(t);
  const elsewhere = await mkdtemp(path.join(cacheDir, 'elsewhere-'));
  const batch = createExerciseBatch('self-test', { cacheDir });
  try {
    const good = batch.add('Console.Write(Path.GetFileName(Environment.CurrentDirectory));\n');
    const bad = batch.add('int a = "文字";\n', { path: path.join(cacheDir, 'bad.cs') });
    await assert.rejects(good.artifact(), /まだコンパイルされていません/);
    await batch.compile();

    const { ok, dllPath, log } = await good.artifact();
    assert.deepEqual({ ok, log }, { ok: true, log: '' });
    assert.equal(path.isAbsolute(dllPath), true);
    assert.equal(path.dirname(path.dirname(dllPath)), batch.directory);
    const { stdout } = await promisify(execFile)('dotnet', [dllPath], { cwd: elsewhere });
    assert.equal(stdout, path.basename(elsewhere));

    const failed = await bad.artifact();
    assert.deepEqual([failed.ok, failed.dllPath], [false, undefined]);
    assert.ok(failed.log.startsWith(`${path.join(cacheDir, 'bad.cs')}(1,9): error CS0029: `), failed.log);

    await batch.cleanup();
    await assert.rejects(access(dllPath), { code: 'ENOENT' });
  } finally {
    await batch.cleanup();
  }
});

test('fileBased なら、dotnet run ファイル.cs と同じ設定で動かす', async (t) => {
  const cacheDir = await makeCacheDir(t);
  const file = path.join(cacheDir, 'example.cs');
  const json = 'Console.Write(System.Text.Json.JsonSerializer.Serialize(new Box(3)));\nrecord Box(int Size);\n';
  const project = createExerciseBatch('self-test', { cacheDir });
  const single = createExerciseBatch('self-test', { cacheDir, fileBased: true });
  try {
    const [projectJson, singleJson] = [project, single].map((batch) => batch.add(json));
    const entry = single.add('Console.Write(AppContext.GetData("EntryPointFilePath"));\n', { path: file });
    const crash = single.add('\nthrow new Exception("壊れた");\n', { path: file });
    await Promise.all([project.compile(), single.compile()]);
    assert.equal((await projectJson.run()).stdout, '{"Size":3}');
    // .cs だけのアプリでは、リフレクションを使う JSON の変換が止められている。
    const failed = await singleJson.run();
    assert.equal(failed.ok, false);
    assert.match(failed.log, /InvalidOperationException: Reflection-based serialization has been disabled/);
    assert.equal((await entry.run()).stdout, file);
    assert.ok((await crash.run()).log.includes(`${file}:line 2`)); // 例外の表示に、元のファイルの行番号が出る。
  } finally {
    await Promise.all([project, single].map((batch) => batch.cleanup()));
  }
});

test('dotnet build と同じく、ソースジェネレーターが動き、エラー扱いの警告と分析も失敗にする', async (t) => {
  const batch = createExerciseBatch('self-test', { cacheDir: await makeCacheDir(t) });
  try {
    const regex = batch.add(`using System.Text.RegularExpressions;
Console.Write(Pattern.Digits().IsMatch("a1"));
partial class Pattern { [GeneratedRegex("[0-9]")] public static partial Regex Digits(); }
`);
    const obsolete = batch.add(`var formatter = new System.Runtime.Serialization.Formatters.Binary.BinaryFormatter();
formatter.Serialize(Stream.Null, 1);
`);
    const preview = batch.add(`Preview.Run();
[System.Runtime.Versioning.RequiresPreviewFeatures] static class Preview { public static void Run() { } }
`);
    const unsafe = batch.add('unsafe { int a = 1; int* p = &a; }\n');
    const title = batch.add('[assembly: System.Reflection.AssemblyTitle("A")]\nConsole.Write(1);\n'); // SDK が足す属性と重なる。
    await batch.compile();
    assert.equal((await regex.run()).stdout, 'True');
    for (const [job, code] of [[obsolete, 'SYSLIB0011'], [preview, 'CA2252'], [unsafe, 'CS0227'], [title, 'CS0579']]) {
      const { ok, log } = await job.build();
      assert.equal(ok, false, code);
      assert.match(log, new RegExp(`: error ${code}: `));
    }
  } finally {
    await batch.cleanup();
  }
});

test('mapConcurrently は、上限の数ずつ動かし、元の順で結果を返す', async () => {
  let running = 0;
  let most = 0;
  const results = await mapConcurrently([5, 1, 4, 2, 3], async (item) => {
    most = Math.max(most, ++running);
    await setTimeout(item * 10);
    running--;
    return item * 2;
  }, 2);
  assert.deepEqual(results, [10, 2, 8, 4, 6]);
  assert.equal(most, 2);
  assert.deepEqual(await mapConcurrently([], () => assert.fail()), []);
});

test('mapConcurrently は、失敗したら残りを始めない', async () => {
  const started = [];
  const gate = Promise.withResolvers();
  const running = mapConcurrently([1, 2, 3, 4], async (item) => {
    started.push(item);
    if (item === 1) throw new Error('失敗 1');
    await gate.promise;
  }, 2);
  await assert.rejects(running, /失敗 1/);
  gate.resolve();
  await setTimeout(0); // 動いていた 2 が終わっても、3 は始まらない。
  assert.deepEqual(started, [1, 2]);
});

test('残っていた古い一時フォルダーだけを消す', async (t) => {
  const cacheDir = await makeCacheDir(t);
  const hours = (count) => new Date(Date.now() - count * 60 * 60 * 1000);
  const make = async (name, modified) => {
    const directory = await mkdtemp(path.join(cacheDir, name));
    await mkdir(path.join(directory, 'checker'));
    await writeFile(path.join(directory, 'checker/ExerciseCheck.csproj'), '');
    await utimes(directory, modified, modified);
    return directory;
  };
  const stale = await make('exercise-check-self-test-2147483647-', hours(2)); // 使われることのない番号。
  const legacy = await make('exercise-check-self-test-', hours(2)); // 以前の版は、番号を入れなかった。
  const recent = await make('exercise-check-self-test-', hours(0.5));
  const inUse = await make(`exercise-check-self-test-${process.pid}-`, hours(2));
  const unrelated = await make('self-test-', hours(2));
  const batch = createExerciseBatch('self-test', { cacheDir });
  try {
    await batch.compile();
    assert.equal(path.dirname(batch.directory), cacheDir);
    for (const directory of [stale, legacy]) await assert.rejects(access(directory), { code: 'ENOENT' });
    for (const directory of [recent, inUse, unrelated]) await access(directory);
  } finally {
    await batch.cleanup();
  }
});

test('名前が似ているだけの古いファイル・フォルダー・リンクは消さない', async (t) => {
  const cacheDir = await makeCacheDir(t);
  const old = new Date(Date.now() - 3 * 60 * 60 * 1000);
  const report = path.join(cacheDir, 'exercise-check-report.json');
  const output = path.join(cacheDir, 'exercise-check-custom-output'); // output は 6 文字で、mkdtemp が付ける文字と見分けられない。
  const file = path.join(cacheDir, 'exercise-check-self-test-2147483647-abcdef');
  const link = path.join(cacheDir, 'exercise-check-self-test-2147483647-ghijkl');
  const target = await mkdtemp(path.join(cacheDir, 'self-test-'));
  const batch = createExerciseBatch('self-test', { cacheDir });
  try {
    await writeFile(report, '{}');
    await mkdir(output);
    await writeFile(path.join(output, 'result.txt'), '');
    await writeFile(file, '');
    await symlink(target, link, 'junction'); // junction は、Windows で管理者でなくても作れる。
    for (const entry of [report, output, file, target]) await utimes(entry, old, old);
    await lutimes(link, old, old);
    await batch.compile();
    for (const entry of [report, path.join(output, 'result.txt'), file, link, target]) await access(entry);
  } finally {
    await batch.cleanup();
  }
});
