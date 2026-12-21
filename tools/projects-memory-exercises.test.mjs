// 「プロジェクトの組み立て」と「メモリの片付け」の演習
// (`code/advanced/11-project-structure/exN.*` と `code/advanced/12-memory-cleanup/exN.*`)を実際に動かして採点する。
// 初期コードとよくある間違いは不合格、解答と正しい別解は合格になることを確かめる。
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { gradeOutput } from '../src/lib/grading.mjs';
import { createExerciseBatch } from './exercise-batch.mjs';

const folders = {
  projects: new URL('../code/advanced/11-project-structure/', import.meta.url),
  memory: new URL('../code/advanced/12-memory-cleanup/', import.meta.url),
};
const batch = createExerciseBatch('projects-memory');
const read = async (folder, name) => (await readFile(new URL(name, folders[folder]), 'utf8')).replaceAll('\r\n', '\n');

// 11 の演習1: #if で版と上限を決める所
const trialBlock = `#if TRIAL
    string edition = "お試し版";
    bool tooMany = count > 3;
#else
    string edition = "製品版";
    bool tooMany = false;
#endif
    if (tooMany)
    {
        Console.WriteLine($"{edition} {count} 個: 3 個まで");
        return;
    }
    Console.WriteLine($"{edition} {count} 個: 受け付け");
`;
// 1 行目の #define TRIAL を消したときに期待される出力
const productOutput = ['製品版 1 個: 受け付け', '製品版 3 個: 受け付け', '製品版 4 個: 受け付け', '製品版 10 個: 受け付け'].join('\n');
// 11 の演習2: 既定の C# の版
const defaultSwitch = `    return framework switch
    {
        "net8.0" => 12,
        "net9.0" => 13,
        _ => 14,
    };
`;
const chosenBlock = `    if (langVersion is int chosen)
    {
        return chosen;
    }
`;
// 12 の演習1: Drawer の片付けの中身
const drawerBody = `        if (_disposed) return;
        if (disposing)
        {
            // ファイナライザーから来たときは、ほかのオブジェクトに触らない
            _note.Dispose();
        }
        Console.WriteLine($"  鍵 {key} を返す");
        _disposed = true;
        base.Dispose(disposing);
`;
// 12 の演習2: Get の中身
const getBody = `        if (_shelf.TryGetValue(name, out var weak) && weak.TryGetTarget(out Picture? kept))
        {
            Console.WriteLine($"使い回す: {name}");
            return kept;
        }
        Console.WriteLine($"読み込む: {name}");
        Picture picture = Load(name);
        _shelf[name] = new WeakReference<Picture>(picture);
        return picture;
`;
const seatEquals = 'public bool Equals(Seat other) => Row == other.Row && Number == other.Number;';

/**
 * 演習ごとの答案。編集は `[元の文字列, 新しい文字列]` の一覧で、元の文字列は解答に 1 か所だけある。
 * product は、11 の演習1で 1 行目を消した製品版でも確かめる答案。
 */
const exercises = {
  'projects/ex1': {
    product: true,
    wrong: {
      '#if の条件を逆にした': [['#if TRIAL\n    string', '#if !TRIAL\n    string']],
      '3 個で断った': [['count > 3', 'count >= 3']],
      '4 個も受け付けた': [['count > 3', 'count > 4']],
      '版の名前を入れ替えた': [['string edition = "お試し版";', 'string edition = "製品版";'], ['string edition = "製品版";\n    bool tooMany = false;', 'string edition = "お試し版";\n    bool tooMany = false;']],
    },
    // TRIAL のある出力は合うが、1 行目を消した製品版で違いが出る答案
    productWrong: {
      'if 文と定数で書いた': [[trialBlock.slice(0, trialBlock.indexOf('    if (tooMany)')), `    const bool trial = true;
    string edition = trial ? "お試し版" : "製品版";
    bool tooMany = trial && count > 3;
`]],
      '製品版にも上限を付けた': [['bool tooMany = false;', 'bool tooMany = count > 3;']],
      '版の名前を決め打ちにした': [['string edition = "製品版";', 'string edition = "お試し版";']],
    },
    right: {
      '#if の中で表示を書き分けた': [[trialBlock, `#if TRIAL
    if (count > 3)
    {
        Console.WriteLine($"お試し版 {count} 個: 3 個まで");
    }
    else
    {
        Console.WriteLine($"お試し版 {count} 個: 受け付け");
    }
#else
    Console.WriteLine($"製品版 {count} 個: 受け付け");
#endif
`]],
      '上限の数を #if で決めた': [[trialBlock, `#if TRIAL
    const string edition = "お試し版";
    const int limit = 3;
#else
    const string edition = "製品版";
    const int limit = int.MaxValue;
#endif
    string result = count > limit ? $"{limit} 個まで" : "受け付け";
    Console.WriteLine($"{edition} {count} 個: {result}");
`]],
      '#if !TRIAL で書いた': [[trialBlock.slice(0, trialBlock.indexOf('    if (tooMany)')), `#if !TRIAL
    string edition = "製品版";
    bool tooMany = false;
#else
    string edition = "お試し版";
    bool tooMany = count >= 4;
#endif
`]],
    },
  },
  'projects/ex2': {
    wrong: {
      'LangVersion を見なかった': [[chosenBlock, '']],
      '既定の版をいつも 14 にした': [[defaultSwitch, '    return 14;\n']],
      'LangVersion で版を下げられないとした': [['langVersion is int chosen', 'langVersion is int chosen && chosen >= 14']],
      'Lock を C# の版で決めた': [['return framework is "net9.0" or "net10.0";', 'return CSharpVersion(framework, langVersion) >= 13;']],
      'LangVersion を上げると Lock があるとした': [['return framework is "net9.0" or "net10.0";', 'return langVersion >= 13 || framework is "net9.0" or "net10.0";']],
      'Lock を .NET 10 だけにした': [['return framework is "net9.0" or "net10.0";', 'return framework == "net10.0";']],
    },
    right: {
      '?? でまとめた': [[chosenBlock + defaultSwitch, `    return langVersion ?? framework switch
    {
        "net8.0" => 12,
        "net9.0" => 13,
        _ => 14,
    };
`]],
      '版の番号から計算した': [[defaultSwitch, '    return int.Parse(framework[3..^2]) + 4;\n'], ['return framework is "net9.0" or "net10.0";', 'return int.Parse(framework[3..^2]) >= 9;']],
      'net8.0 かどうかで決めた': [['return framework is "net9.0" or "net10.0";', 'return framework != "net8.0";']],
    },
  },
  'memory/ex1': {
    wrong: {
      'base.Dispose を呼ばなかった': [['        base.Dispose(disposing);\n', '']],
      '基底を先に片付けた': [[drawerBody, `        if (_disposed) return;
        base.Dispose(disposing);
        if (disposing)
        {
            _note.Dispose();
        }
        Console.WriteLine($"  鍵 {key} を返す");
        _disposed = true;
`]],
      'disposing を見ずにメモを閉じた': [[drawerBody, `        if (_disposed) return;
        _note.Dispose();
        Console.WriteLine($"  鍵 {key} を返す");
        _disposed = true;
        base.Dispose(disposing);
`]],
      '自分の印で 2 回目を止めなかった': [['        if (_disposed) return;\n        if (disposing)', '        if (disposing)']],
      'false のとき鍵を返さなかった': [[drawerBody, `        if (_disposed) return;
        if (disposing)
        {
            _note.Dispose();
            Console.WriteLine($"  鍵 {key} を返す");
        }
        _disposed = true;
        base.Dispose(disposing);
`]],
    },
    right: {
      'finally で基底を呼んだ': [[drawerBody, `        if (_disposed) return;
        try
        {
            if (disposing)
            {
                _note.Dispose();
            }
            Console.WriteLine($"  鍵 {key} を返す");
            _disposed = true;
        }
        finally
        {
            base.Dispose(disposing);
        }
`]],
      'if (!_disposed) で囲んだ': [[drawerBody, `        if (!_disposed)
        {
            if (disposing)
            {
                _note.Dispose();
            }
            Console.WriteLine($"  鍵 {key} を返す");
            _disposed = true;
        }
        base.Dispose(disposing);
`]],
    },
  },
  'memory/ex2': {
    wrong: {
      'いつも読み込んだ': [[getBody, `        Console.WriteLine($"読み込む: {name}");
        Picture picture = Load(name);
        _shelf[name] = new WeakReference<Picture>(picture);
        return picture;
`]],
      'Add で覚えた': [['_shelf[name] = new WeakReference<Picture>(picture);', '_shelf.Add(name, new WeakReference<Picture>(picture));']],
      'TryAdd で覚えた': [['_shelf[name] = new WeakReference<Picture>(picture);', '_shelf.TryAdd(name, new WeakReference<Picture>(picture));']],
      '絵が残っているか確かめなかった': [[getBody, `        if (_shelf.TryGetValue(name, out var weak))
        {
            weak.TryGetTarget(out Picture? kept);
            Console.WriteLine($"使い回す: {name}");
            return kept!;
        }
        Console.WriteLine($"読み込む: {name}");
        Picture picture = Load(name);
        _shelf[name] = new WeakReference<Picture>(picture);
        return picture;
`]],
    },
    right: {
      'SetTarget で入れ直した': [['        _shelf[name] = new WeakReference<Picture>(picture);\n', `        if (weak is null)
        {
            _shelf.Add(name, new WeakReference<Picture>(picture));
        }
        else
        {
            weak.SetTarget(picture);
        }
`]],
      'if を入れ子にした': [[getBody, `        if (_shelf.TryGetValue(name, out var weak))
        {
            if (weak.TryGetTarget(out Picture? kept))
            {
                Console.WriteLine($"使い回す: {name}");
                return kept;
            }
        }
        Console.WriteLine($"読み込む: {name}");
        var picture = Load(name);
        _shelf[name] = new(picture);
        return picture;
`]],
    },
  },
  'memory/ex3': {
    wrong: {
      'IEquatable を付けなかった': [[' : IEquatable<Seat>', '']],
      '列だけ比べた': [[seatEquals, 'public bool Equals(Seat other) => Row == other.Row;']],
      '列と番号を取り違えた': [[seatEquals, 'public bool Equals(Seat other) => Row == other.Number && Number == other.Row;']],
      'object の Equals に任せた': [[seatEquals, 'public bool Equals(Seat other) => Equals((object)other);']],
    },
    right: {
      'タプルで比べた': [[seatEquals, 'public bool Equals(Seat other) => (Row, Number) == (other.Row, other.Number);']],
      '本体を { } で書いた': [[seatEquals, `public bool Equals(Seat other)
    {
        return Row == other.Row && Number == other.Number;
    }`]],
    },
  },
};

function rewrite(solution, edits) {
  return edits.reduce((source, [from, to]) => {
    assert.equal(source.split(from).length, 2, `解答に「${from}」がちょうど 1 か所ありません。`);
    return source.replace(from, () => to);
  }, solution);
}

// 1 行目の #define TRIAL を消して、製品版にする
function product(source) {
  assert.ok(source.startsWith('#define TRIAL\n'), '1 行目が #define TRIAL ではありません。');
  return source.slice('#define TRIAL\n'.length);
}

async function grade(answer, expected) {
  const build = await answer.build();
  assert.ok(build.ok, build.log);
  const result = await answer.run();
  assert.equal(result.timedOut, false, '終わらない答案です。');
  return { ...result, correct: result.ok && gradeOutput(expected, result.stdout).correct };
}

before(() => batch.compile());
after(() => batch.cleanup());

describe('演習の答案', { concurrency: 4 }, () => {
  for (const [key, { wrong, right, productWrong = {}, product: checkProduct }] of Object.entries(exercises)) {
    const [folder, exercise] = key.split('/');
    const expected = () => read(folder, `${exercise}.out`);
    const solutionText = () => read(folder, `${exercise}.cs`);
    const answers = { '解答': [], ...right };
    for (const [name, edits] of Object.entries(answers)) {
      const answer = batch.add(async () => rewrite(await solutionText(), edits));
      test(`${key}: ${name === '解答' ? '解答は合格' : `別解も合格 — ${name}`}`, async () => {
        const result = await grade(answer, await expected());
        assert.ok(result.correct, result.log);
      });
      if (checkProduct) {
        const productAnswer = batch.add(async () => product(rewrite(await solutionText(), edits)));
        test(`${key}: 製品版でも合う — ${name}`, async () => {
          const result = await grade(productAnswer, productOutput);
          assert.ok(result.correct, result.log);
        });
      }
    }
    const starter = batch.add(() => read(folder, `${exercise}.starter.cs`));
    test(`${key}: 初期コードは不合格`, async () => {
      assert.equal((await grade(starter, await expected())).correct, false);
    });
    for (const [name, edits] of Object.entries(wrong)) {
      const answer = batch.add(async () => rewrite(await solutionText(), edits));
      test(`${key}: 不合格になる — ${name}`, async () => {
        const result = await grade(answer, await expected());
        assert.equal(result.correct, false, 'この間違いでも合格します。違いが出力に表れる入力を選んでください。');
        // 例外で止まったときだけ、正常に終わらなくてよい。
        if (!result.ok) assert.match(result.log, /Unhandled exception/, result.log);
      });
    }
    for (const [name, edits] of Object.entries(productWrong)) {
      const answer = batch.add(async () => product(rewrite(await solutionText(), edits)));
      test(`${key}: 製品版で不合格になる — ${name}`, async () => {
        const result = await grade(answer, productOutput);
        assert.equal(result.correct, false, '製品版でも違いが出ません。');
      });
    }
  }
});
