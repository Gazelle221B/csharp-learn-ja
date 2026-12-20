// 「HttpClient と JSON」の演習(`code/advanced/07-http-and-json/exN.*`)を実際に動かして採点する。
// 初期コードとよくある間違いは不合格、解答は合格になることを確かめる。
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { gradeOutput } from '../src/lib/grading.mjs';
import { createExerciseBatch } from './exercise-batch.mjs';

const folder = new URL('../code/advanced/07-http-and-json/', import.meta.url);
const batch = createExerciseBatch('http-json');
const read = async (name) => (await readFile(new URL(name, folder), 'utf8')).replaceAll('\r\n', '\n');

const nullCheck = '        if (booking is null)\n        {\n            return "受け取れない";\n        }\n';
const timeoutCatch = 'catch (OperationCanceledException ex) when (ex.InnerException is TimeoutException)';
/** 名前: `[元の文字列, 新しい文字列]` の一覧。元の文字列は、解答に 1 か所だけある。 */
const mistakes = {
  ex1: {
    '成功を 200 だけにした': [['!response.IsSuccessStatusCode', 'response.StatusCode != HttpStatusCode.OK']],
    '404 をほかの失敗とまとめた': [['return "その案内はない";', 'return "いまは使えない";']],
  },
  ex2: {
    '星の名前の required を外して仮の値を入れた': [['public required string Star { get; init; }', 'public string Star { get; init; } = "";']],
    '席の数の required を外した': [['public required int Seats', 'public int Seats']],
    '全体が null の予約を受け取った': [[nullCheck, ''], ['{booking.Star} {booking.Seats}', '{booking?.Star} {booking?.Seats}'], ['{booking.Guide ??', '{booking?.Guide ??']],
    '案内係まで必須にした': [['public string? Guide', 'public required string? Guide']],
  },
  ex3: {
    '自分の合図でなければ時間切れと決めた': [[timeoutCatch, 'catch (OperationCanceledException)']],
    '取りやめを調べなかった': [['when (token.IsCancellationRequested)', 'when (false)']],
  },
};

function rewrite(solution, edits) {
  return edits.reduce((source, [from, to]) => {
    assert.equal(source.split(from).length, 2, `解答に「${from}」がちょうど 1 か所ありません。`);
    return source.replace(from, () => to);
  }, solution);
}

async function grade(exercise, answer) {
  const build = await answer.build();
  assert.ok(build.ok, build.log);
  const result = await answer.run();
  assert.equal(result.timedOut, false, '終わらない答案です。');
  return { ...result, correct: result.ok && gradeOutput(await read(`${exercise}.out`), result.stdout).correct };
}

before(() => batch.compile());
after(() => batch.cleanup());

for (const [exercise, wrong] of Object.entries(mistakes)) {
  const solution = batch.add(() => read(`${exercise}.cs`));
  test(`${exercise}: 解答は合格`, async () => {
    const result = await grade(exercise, solution);
    assert.ok(result.correct, result.log);
  });
  const starter = batch.add(() => read(`${exercise}.starter.cs`));
  test(`${exercise}: 初期コードは不合格`, async () => {
    assert.equal((await grade(exercise, starter)).correct, false);
  });
  for (const [name, edits] of Object.entries(wrong)) {
    const answer = batch.add(async () => rewrite(await read(`${exercise}.cs`), edits));
    test(`${exercise}: 不合格になる — ${name}`, async () => {
      const result = await grade(exercise, answer);
      assert.equal(result.correct, false, 'この間違いでも合格します。違いが出力に表れる入力を選んでください。');
      if (!result.ok) assert.match(result.log, /Unhandled exception/, result.log);
    });
  }
}
