import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import path from 'node:path';
import { createExerciseBatch } from './exercise-batch.mjs';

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
    for (const { directory } of batches) assert.match(path.basename(directory), /^exercise-check-self-test-/);
  } finally {
    await Promise.all(batches.map((batch) => batch.cleanup()));
  }
  for (const { directory } of batches) await assert.rejects(access(directory), { code: 'ENOENT' });
});
