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

// 11 の演習1と演習2: #if で版と上限を決める所
const trialBlock = `#if TRIAL
    string edition = "お試し版";
    bool tooMany = count > 3;
#else
    string edition = "製品版";
    bool tooMany = false;
#endif
`;
const printBlock = `    if (tooMany)
    {
        Console.WriteLine($"  {edition}: 3 個まで");
        return;
    }
    Console.WriteLine($"  {edition}: 受け付け");
`;
// 11 の演習3: 既定の C# の版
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
const lockLine = 'return framework is "net9.0" or "net10.0";';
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
const remember = '_shelf[name] = new WeakReference<Picture>(picture);';
const seatEquals = 'public bool Equals(Seat other) => Row == other.Row && Number == other.Number;';

/**
 * 演習ごとの答案。編集は `[元の文字列, 新しい文字列]` の一覧で、元の文字列は解答に 1 か所だけある。
 * product は、同じ答案から 1 行目の #define TRIAL を消して採点する演習(11 の演習2)。
 * productWrong は、お試し版の演習1には合格するが、製品版の演習2で不合格になる答案。
 * undetected は、採点では見分けられないと本文に書いた答案。合格することを確かめ、本文と食い違わないようにする。
 */
const exercises = {
  'projects/ex1': {
    product: 'ex2',
    wrong: {
      '#if の条件を逆にした': [['#if TRIAL\n    string', '#if !TRIAL\n    string']],
      '3 個で断った': [['count > 3', 'count >= 3']],
      '4 個も受け付けた': [['count > 3', 'count > 4']],
      '版の名前を入れ替えた': [['string edition = "お試し版";', 'string edition = "製品版";'], ['string edition = "製品版";\n    bool tooMany = false;', 'string edition = "お試し版";\n    bool tooMany = false;']],
      // int.MaxValue に 1 を足すと負の数になり、上限を超えていないと判定してしまう
      'お試し版の上限を足し算で確かめた': [['count > 3', 'count + 1 > 4']],
    },
    productWrong: {
      'お試し版だけ固定した': [[trialBlock, `    string edition = "お試し版";
    bool tooMany = count > 3;
`]],
      '製品版に上限 10 を残した': [['bool tooMany = false;', 'bool tooMany = count > 10;']],
      '製品版の上限を int.MaxValue にして >= で比べた': [['bool tooMany = false;', 'bool tooMany = count >= int.MaxValue;']],
      'if 文と定数で書いた': [[trialBlock, `    const bool trial = true;
    string edition = trial ? "お試し版" : "製品版";
    bool tooMany = trial && count > 3;
`]],
      '製品版にも上限を付けた': [['bool tooMany = false;', 'bool tooMany = count > 3;']],
      '版の名前を決め打ちにした': [['string edition = "製品版";', 'string edition = "お試し版";']],
    },
    right: {
      '版名と判定をタプルにした': [[trialBlock + printBlock, `#if TRIAL
    var (edition, result) = ("お試し版", count > 3 ? "3 個まで" : "受け付け");
#else
    var (edition, result) = ("製品版", "受け付け");
#endif
    Console.WriteLine($"  {edition}: {result}");
`]],
      '#if の中で表示を書き分けた': [[trialBlock + printBlock, `#if TRIAL
    if (count > 3)
    {
        Console.WriteLine("  お試し版: 3 個まで");
    }
    else
    {
        Console.WriteLine("  お試し版: 受け付け");
    }
#else
    Console.WriteLine("  製品版: 受け付け");
#endif
`]],
      '上限の数を #if で決めた': [[trialBlock + printBlock, `#if TRIAL
    const string edition = "お試し版";
    const int limit = 3;
#else
    const string edition = "製品版";
    const int limit = int.MaxValue;
#endif
    string result = count > limit ? $"{limit} 個まで" : "受け付け";
    Console.WriteLine($"  {edition}: {result}");
`]],
      '#if !TRIAL で書いた': [[trialBlock, `#if !TRIAL
    string edition = "製品版";
    bool tooMany = false;
#else
    string edition = "お試し版";
    bool tooMany = count >= 4;
#endif
`]],
    },
  },
  'projects/ex3': {
    wrong: {
      'LangVersion を見なかった': [[chosenBlock, '']],
      '既定の版をいつも 14 にした': [[defaultSwitch, '    return 14;\n']],
      'LangVersion で版を下げられないとした': [['langVersion is int chosen', 'langVersion is int chosen && chosen >= 14']],
      'net9.0 で明示した C# 12 を無視した': [['langVersion is int chosen', 'langVersion is int chosen && framework != "net9.0"']],
      'Lock を C# の版で決めた': [[lockLine, 'return CSharpVersion(framework, langVersion) >= 13;']],
      'LangVersion を書くと Lock がないとした': [[lockLine, 'return langVersion is null && framework is "net9.0" or "net10.0";']],
      'Lock を .NET 10 だけにした': [[lockLine, 'return framework == "net10.0";']],
    },
    right: {
      '?? でまとめた': [[chosenBlock + defaultSwitch, `    return langVersion ?? framework switch
    {
        "net8.0" => 12,
        "net9.0" => 13,
        _ => 14,
    };
`]],
      'switch 文で書いた': [[defaultSwitch, `    switch (framework)
    {
        case "net8.0":
            return 12;
        case "net9.0":
            return 13;
        default:
            return 14;
    }
`]],
      '版の番号から計算した': [[defaultSwitch, '    return int.Parse(framework[3..^2]) + 4;\n'], [lockLine, 'return int.Parse(framework[3..^2]) >= 9;']],
      'net8.0 かどうかで決めた': [[lockLine, 'return framework != "net8.0";']],
    },
  },
  'memory/ex1': {
    wrong: {
      'base.Dispose を呼ばなかった': [['        base.Dispose(disposing);\n', '']],
      'いつも base.Dispose(true) を呼んだ': [['base.Dispose(disposing);', 'base.Dispose(true);']],
      'disposing を逆にして渡した': [['base.Dispose(disposing);', 'base.Dispose(!disposing);']],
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
      '== true で明示した': [['        if (disposing)\n', '        if (disposing == true)\n']],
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
      '使い回すときに写しを返した': [['return kept;', 'return kept with { };']],
      '読み込んだ絵の写しを返した': [['        return picture;\n', '        return picture with { };\n']],
      'Add で覚えた': [[remember, '_shelf.Add(name, new WeakReference<Picture>(picture));']],
      'TryAdd で覚えた': [[remember, '_shelf.TryAdd(name, new WeakReference<Picture>(picture));']],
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
      'Remove してから Add した': [[remember, `_shelf.Remove(name);
        _shelf.Add(name, new WeakReference<Picture>(picture));`]],
      'SetTarget で入れ直した': [['        ' + remember + '\n', `        if (weak is null)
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
      '番号だけ比べた': [[seatEquals, 'public bool Equals(Seat other) => Number == other.Number;']],
      '列と番号を取り違えた': [[seatEquals, 'public bool Equals(Seat other) => Row == other.Number && Number == other.Row;']],
      'object の Equals に任せた': [[seatEquals, 'public bool Equals(Seat other) => Equals((object)other);']],
    },
    // int を object として渡すので箱はできるが、Seat の Equals(object?) は呼ばないので数に出ない
    undetected: {
      'object.Equals で列と番号を比べた': [[seatEquals, 'public bool Equals(Seat other) => object.Equals(Row, other.Row) && object.Equals(Number, other.Number);']],
    },
    right: {
      'IEquatable<Seat>.Equals を明示的に実装した': [[seatEquals, 'bool IEquatable<Seat>.Equals(Seat other) => Row == other.Row && Number == other.Number;']],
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

// 1 行目の #define TRIAL と続く空行を消して、製品版の演習2の形にする
function product(source) {
  const head = '#define TRIAL\n\n';
  assert.ok(source.startsWith(head), '1 行目が #define TRIAL ではありません。');
  return source.slice(head.length);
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

test('projects/ex2: 初期コードと解答は、演習1から 1 行目を消した物', async () => {
  assert.equal(await read('projects', 'ex2.starter.cs'), product(await read('projects', 'ex1.starter.cs')));
  assert.equal(await read('projects', 'ex2.cs'), product(await read('projects', 'ex1.cs')));
});

describe('演習の答案', { concurrency: 4 }, () => {
  for (const [key, { wrong, right, productWrong = {}, undetected = {}, product: productExercise }] of Object.entries(exercises)) {
    const [folder, exercise] = key.split('/');
    const expected = () => read(folder, `${exercise}.out`);
    const productExpected = () => read(folder, `${productExercise}.out`);
    const solutionText = () => read(folder, `${exercise}.cs`);
    const answers = { '解答': [], ...right };
    for (const [name, edits] of Object.entries(answers)) {
      const answer = batch.add(async () => rewrite(await solutionText(), edits));
      test(`${key}: ${name === '解答' ? '解答は合格' : `別解も合格 — ${name}`}`, async () => {
        const result = await grade(answer, await expected());
        assert.ok(result.correct, result.log);
      });
      if (productExercise) {
        const productAnswer = batch.add(async () => product(rewrite(await solutionText(), edits)));
        test(`${folder}/${productExercise}: 製品版でも合格 — ${name}`, async () => {
          const result = await grade(productAnswer, await productExpected());
          assert.ok(result.correct, result.log);
        });
      }
    }
    const starter = batch.add(() => read(folder, `${exercise}.starter.cs`));
    test(`${key}: 初期コードは不合格`, async () => {
      assert.equal((await grade(starter, await expected())).correct, false);
    });
    if (productExercise) {
      const productStarter = batch.add(() => read(folder, `${productExercise}.starter.cs`));
      test(`${folder}/${productExercise}: 初期コードは不合格`, async () => {
        assert.equal((await grade(productStarter, await productExpected())).correct, false);
      });
    }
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
      const answer = batch.add(async () => rewrite(await solutionText(), edits));
      const productAnswer = batch.add(async () => product(rewrite(await solutionText(), edits)));
      test(`${folder}/${productExercise}: 演習1は通っても製品版で不合格 — ${name}`, async () => {
        assert.ok((await grade(answer, await expected())).correct, 'お試し版の演習1で、すでに不合格です。wrong に移してください。');
        const result = await grade(productAnswer, await productExpected());
        assert.equal(result.correct, false, '製品版でも違いが出ません。');
      });
    }
    for (const [name, edits] of Object.entries(undetected)) {
      const answer = batch.add(async () => rewrite(await solutionText(), edits));
      test(`${key}: 採点では見分けられない(本文に書いた) — ${name}`, async () => {
        const result = await grade(answer, await expected());
        assert.ok(result.correct, '見分けられるようになりました。本文の「採点では見分けられない書き方」を直し、wrong に移してください。');
      });
    }
  }
});
