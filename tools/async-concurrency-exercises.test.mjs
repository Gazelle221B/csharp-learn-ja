// 「await の仕組み」と「並行処理の道具」の演習
// (`code/advanced/08-how-await-works/exN.*`、`code/advanced/09-concurrency-tools/exN.*`)を実際に動かして採点する。
// 初期コードとよくある間違いは不合格、解答と正しい別解は合格になることを確かめる。
// 確かめる側は時間で順番を作らないので、正しい答えに遅れを足しても合格する。
// 終わらない答案は、動かす側の制限時間で不合格にする。
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { gradeOutput } from '../src/lib/grading.mjs';
import { createExerciseBatch } from './exercise-batch.mjs';

const root = new URL('../code/advanced/', import.meta.url);
const batch = createExerciseBatch('async-concurrency');
const read = async (name) => (await readFile(new URL(name, root), 'utf8')).replaceAll('\r\n', '\n');

const openNow = `    if (awaiter.IsCompleted)
    {
        open(awaiter.GetResult());
        return;
    }
`;
const openLater = 'awaiter.OnCompleted(() => open(awaiter.GetResult()));';
const enter = '    await ovens.WaitAsync(token);\n    try\n    {\n';
// 正しい答えに足す遅れ。確かめる側は時間で順番を作らないので、どこに足しても合格する。
const delay = (indent, ms = 1250) => `${' '.repeat(indent)}await Task.Delay(${ms});   // 遅れる\n`;
const late = delay(4);
// 08 の演習3は await を使わないので、止まって遅れる。
const sleep = (indent) => `${' '.repeat(indent)}Thread.Sleep(300);   // 止まって遅れる\n`;
const orderParts = '    await orderParts();   // 部品を頼み、届くまで待つ\n';
const handOut = `    var options = new ParallelOptions { MaxDegreeOfParallelism = limit };
    await Parallel.ForEachAsync(Enumerable.Range(0, shops.Length), options,
        async (i, token) => results[i] = await AskAsync(shops[i]));
    return results;
`;

/** 演習ごとの答案。編集は `[元の文字列, 新しい文字列]` の一覧で、元の文字列は解答に 1 か所だけある。 */
const exercises = {
  '08-how-await-works/ex1': {
    wrong: {
      '待った後で番号を付けた': [['    current.Value = number;\n', ''], [orderParts, orderParts + '    current.Value = number;\n']],
      'スレッドごとの入れ物にした': [['new AsyncLocal<string?>()', 'new ThreadLocal<string?>()']],
    },
    right: {
      '入れ物を作るときに型を左に書いた': [['var current = new AsyncLocal<string?>()', 'AsyncLocal<string?> current = new()']],
      '番号を付ける前に遅れた': [['    current.Value = number;\n', late + '    current.Value = number;\n']],
      '受け付けた後、部品を頼む前に遅れた': [['    Write("受け付けた");\n', '    Write("受け付けた");\n' + late]],
      '部品が届いた後に遅れた': [[orderParts, orderParts + late]],
    },
  },
  '08-how-await-works/ex2': {
    wrong: {
      '控えない': [['    prices[part] = price;\n', '']],
      '0 円を控えなしとみなした': [['if (prices.TryGetValue(part, out int known))', 'if (prices.TryGetValue(part, out int known) && known != 0)']],
      '尋ねる前に 0 円と控えた': [['    int price = await AskAsync(part);\n', '    prices[part] = 0;\n    int price = await AskAsync(part);\n']],
    },
    right: {
      'ContainsKey で調べた': [['if (prices.TryGetValue(part, out int known))', 'if (prices.ContainsKey(part))'], ['return known;', 'return prices[part];']],
      '控えがないときだけ、尋ねる前に遅れた': [['    int price = await AskAsync(part);\n', late + '    int price = await AskAsync(part);\n']],
      '返事の後、控える前に遅れた': [['    prices[part] = price;\n', late + '    prices[part] = price;\n']],
      '控えた後、返す前に遅れた': [['    return price;\n', late + '    return price;\n']],
    },
  },
  '08-how-await-works/ex3': {
    wrong: {
      '届いているか調べずに登録した': [[openNow, '']],
      'Result で取り出した': [[openLater, 'awaiter.OnCompleted(() => open(delivery.Result));']],
      '失敗を見なかったことにした': [[openLater, 'awaiter.OnCompleted(() => { if (delivery.IsCompletedSuccessfully) open(awaiter.GetResult()); });']],
      '届いていない荷物を登録しなかった': [[`    ${openLater}\n`, '']],
      '届いていた荷物を Result で取り出した': [['        open(awaiter.GetResult());\n        return;', '        open(delivery.Result);\n        return;']],
    },
    right: {
      '続きをメソッドに分けた': [[openNow, '    void Finish() => open(awaiter.GetResult());\n    if (awaiter.IsCompleted)\n    {\n        Finish();\n        return;\n    }\n'], [openLater, 'awaiter.OnCompleted(Finish);']],
      '窓口を出す前に遅れた': [['    var awaiter = delivery.GetAwaiter();\n', sleep(4) + '    var awaiter = delivery.GetAwaiter();\n']],
      '届いた後、開ける前に遅れた': [[openLater, 'awaiter.OnCompleted(() =>\n    {\n' + sleep(8) + '        open(awaiter.GetResult());\n    });']],
      '開けた後と登録した後に遅れた': [['        open(awaiter.GetResult());\n        return;', '        open(awaiter.GetResult());\n' + sleep(8) + '        return;'], [`    ${openLater}\n`, `    ${openLater}\n` + sleep(4)]],
    },
  },
  '09-concurrency-tools/ex1': {
    wrong: {
      '失敗したときに窯を空けない': [['        await bake();\n', '        await bake();\n        ovens.Release();\n'], ['    finally\n    {\n        ovens.Release();\n    }', '    finally\n    {\n    }']],
      '取りやめたときも窯を空けた': [[enter, '    try\n    {\n        await ovens.WaitAsync(token);\n']],
      '取りやめの合図を渡さない': [['ovens.WaitAsync(token)', 'ovens.WaitAsync()']],
      '空きを待たずに入れた': [['await ovens.WaitAsync(token);', '_ = ovens.WaitAsync(token);']],
      '失敗を呼んだ側へ渡さない': [['    finally\n', '    catch (InvalidOperationException)\n    {\n    }\n    finally\n']],
      '空きをすぐ確かめ、なければ取りやめた': [['await ovens.WaitAsync(token);', 'if (!await ovens.WaitAsync(0, token))\n    {\n        throw new OperationCanceledException(token);\n    }']],
      '一度戻ってから空きをすぐ確かめた': [['await ovens.WaitAsync(token);', 'await Task.Yield();\n    if (!await ovens.WaitAsync(0, token))\n    {\n        throw new OperationCanceledException(token);\n    }']],
      '遅れてから空きをすぐ確かめた': [['    await ovens.WaitAsync(token);\n', late + '    if (!await ovens.WaitAsync(0, token))\n    {\n        throw new OperationCanceledException(token);\n    }\n']],
    },
    right: {
      '始める前に遅れた': [['    await ovens.WaitAsync(token);\n', late + '    await ovens.WaitAsync(token);\n']],
      '窯に入れた後、焼く前に遅れた': [['        await bake();\n', delay(8) + '        await bake();\n']],
      '焼いた後、窯を空ける前に遅れた': [['        await bake();\n', '        await bake();\n' + delay(8)]],
      '捕まえて投げ直す形にした': [['        await bake();\n', '        await bake();\n        ovens.Release();\n'], ['    finally\n    {\n        ovens.Release();\n    }', '    catch\n    {\n        ovens.Release();\n        throw;\n    }']],
    },
  },
  '09-concurrency-tools/ex2': {
    wrong: {
      '終わりを知らせない': [['        writer.Complete();\n', '']],
      '満杯のときに待たない': [['await writer.WriteAsync(bread);', 'writer.TryWrite(bread);\n            await Task.CompletedTask;']],
      '失敗の理由を添えない': [['writer.Complete(ex);', 'writer.Complete();']],
      'パンが 1 個もないときに知らせない': [['        writer.Complete();\n', '        if (breads.Any())\n        {\n            writer.Complete();\n        }\n']],
      'MakeAsync からも投げた': [['writer.Complete(ex);', 'writer.Complete(ex);\n        throw;']],
      '遅れてから、待たずに載せた': [['await writer.WriteAsync(bread);', 'await Task.Delay(350);\n            writer.TryWrite(bread);']],
    },
    right: {
      '始める前に遅れた': [['    try\n    {\n        foreach (string bread in breads)', late + '    try\n    {\n        foreach (string bread in breads)']],
      '1 個ずつ、載せる前に遅れた': [['            await writer.WriteAsync(bread);\n', delay(12, 350) + '            await writer.WriteAsync(bread);\n']],
      '全部載せた後、終わりを知らせる前に遅れた': [['        writer.Complete();\n', delay(8) + '        writer.Complete();\n']],
      '失敗を変数に入れ、最後に 1 回だけ知らせた': [
        ['    try\n    {\n        foreach (string bread in breads)', '    Exception? failure = null;\n    try\n    {\n        foreach (string bread in breads)'],
        ['        writer.Complete();\n', ''],
        ['        writer.Complete(ex);\n    }\n', '        failure = ex;\n    }\n    writer.Complete(failure);\n'],
      ],
    },
  },
  '09-concurrency-tools/ex3': {
    wrong: {
      '終わった順に足した': [[handOut, `    var finished = new List<int>();
    var options = new ParallelOptions { MaxDegreeOfParallelism = limit };
    await Parallel.ForEachAsync(shops, options, async (shop, token) =>
    {
        int count = await AskAsync(shop);
        lock (finished)
        {
            finished.Add(count);
        }
    });
    return finished.ToArray();
`]],
      '全部の店へ一度に尋ねた': [[handOut, '    return await Task.WhenAll(shops.Select(AskAsync));\n']],
      '1 店ずつ尋ねた': [['MaxDegreeOfParallelism = limit', 'MaxDegreeOfParallelism = 1']],
      '同時に尋ねる数を 2 に決めた': [['MaxDegreeOfParallelism = limit', 'MaxDegreeOfParallelism = 2']],
    },
    right: {
      '始める前に遅れた': [[handOut, late + handOut]],
      '1 店ずつ、尋ねる前に遅れた': [['        async (i, token) => results[i] = await AskAsync(shops[i]));', '        async (i, token) =>\n        {\n' + delay(12, 300) + '            results[i] = await AskAsync(shops[i]);\n        });']],
      '全部の返事の後に遅れた': [['    return results;\n', late + '    return results;\n']],
      '決めた数ずつ組にして、組ごとに待った': [['    int[] results = new int[shops.Length];\n' + handOut, `    var results = new List<int>();
    foreach (string[] group in shops.Chunk(limit))
    {
        results.AddRange(await Task.WhenAll(group.Select(AskAsync)));
    }
    return results.ToArray();
`]],
      '決めた数の係が、受け持ちの店を順に尋ねた': [['    int[] results = new int[shops.Length];\n' + handOut, `    var results = new int[shops.Length];
    await Task.WhenAll(Enumerable.Range(0, limit).Select(Work));
    return results;

    async Task Work(int first)
    {
        for (int i = first; i < shops.Length; i += limit)
        {
            results[i] = await AskAsync(shops[i]);
        }
    }
`]],
      'SemaphoreSlim で絞った': [[handOut, `    using var seats = new SemaphoreSlim(limit, limit);
    return await Task.WhenAll(shops.Select(async shop =>
    {
        await seats.WaitAsync();
        try
        {
            return await AskAsync(shop);
        }
        finally
        {
            seats.Release();
        }
    }));
`]],
    },
  },
};

function rewrite(solution, edits) {
  return edits.reduce((source, [from, to]) => {
    assert.equal(source.split(from).length, 2, `解答に「${from}」がちょうど 1 か所ありません。`);
    return source.replace(from, () => to);
  }, solution);
}

// 正しい答えは 1 秒ほどで終わる。遅れを足した別解と、混んだ PC の起動の遅れにも余裕を持たせる。
const runLimit = 20_000;

async function grade(exercise, answer) {
  const build = await answer.build();
  assert.ok(build.ok, build.log);
  const result = await answer.run({ timeout: runLimit });
  const correct = result.ok && !result.timedOut && gradeOutput(await read(`${exercise}.out`), result.stdout).correct;
  return { ...result, correct };
}

before(() => batch.compile());
after(() => batch.cleanup());

// 終わらない答案が制限時間まで待つので、答案はいくつか同時に動かす。
describe('演習の答案', { concurrency: 4 }, () => {
for (const [exercise, { wrong, right }] of Object.entries(exercises)) {
  const solution = batch.add(() => read(`${exercise}.cs`));
  test(`${exercise}: 解答は合格`, async () => {
    const result = await grade(exercise, solution);
    assert.ok(result.correct, result.log);
  });
  const starter = batch.add(() => read(`${exercise}.starter.cs`));
  test(`${exercise}: 初期コードは不合格`, async () => {
    assert.equal((await grade(exercise, starter)).correct, false);
  });
  for (const [name, edits] of Object.entries(right)) {
    const answer = batch.add(async () => rewrite(await read(`${exercise}.cs`), edits));
    test(`${exercise}: 別解も合格 — ${name}`, async () => {
      const result = await grade(exercise, answer);
      assert.ok(result.correct, result.log);
    });
  }
  for (const [name, edits] of Object.entries(wrong)) {
    const answer = batch.add(async () => rewrite(await read(`${exercise}.cs`), edits));
    test(`${exercise}: 不合格になる — ${name}`, async () => {
      const result = await grade(exercise, answer);
      assert.equal(result.correct, false, 'この間違いでも合格します。違いが出力に表れる入力を選んでください。');
      // 終わらない答案のほかは、例外で止まったときだけ、正常に終わらなくてよい。
      if (!result.ok && !result.timedOut) assert.match(result.log, /Unhandled exception/, result.log);
    });
  }
}
});
