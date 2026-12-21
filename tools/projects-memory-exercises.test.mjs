// 「プロジェクトの組み立て」と「メモリの片付け」の演習
// (`code/advanced/11-project-structure/exN.*` と `code/advanced/12-memory-cleanup/exN.*`)を実際に動かして採点する。
// 初期コードとよくある間違いは不合格、解答と正しい別解は合格になることを確かめる。
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { gradeOutput, joinVariantOutputs, parseVariants, variantSource } from '../src/lib/grading.mjs';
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
`;
const printBlock = `    if (tooMany)
    {
        Console.WriteLine($"  {edition}: 3 個まで");
        return;
    }
    Console.WriteLine($"  {edition}: 受け付け");
`;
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
 * 11 の演習1は `ex1.variants.json` の通り、同じ答案を #define TRIAL あり・なしの 2 回動かし、つないだ出力で採点する。
 * undetected は、採点では見分けられないと本文に書いた答案。合格することを確かめ、本文と食い違わないようにする。
 */
const exercises = {
  'projects/ex1': {
    wrong: {
      '#if の条件を逆にした': [['#if TRIAL\n    string', '#if !TRIAL\n    string']],
      '3 個で断った': [['count > 3', 'count >= 3']],
      '4 個も受け付けた': [['count > 3', 'count > 4']],
      '1 個と 3 個だけ受け付けた': [['count > 3', 'count is not (1 or 3)']],
      '版の名前を入れ替えた': [['string edition = "お試し版";', 'string edition = "製品版";'], ['string edition = "製品版";\n    bool tooMany = false;', 'string edition = "お試し版";\n    bool tooMany = false;']],
      // int.MaxValue に 1 を足すと負の数になり、上限を超えていないと判定してしまう
      'お試し版の上限を足し算で確かめた': [['count > 3', 'count + 1 > 4']],
      '#if を使わずにお試し版に固定した': [[trialBlock, `    string edition = "お試し版";
    bool tooMany = count > 3;
`]],
      '製品版に上限 10 を残した': [['bool tooMany = false;', 'bool tooMany = count > 10;']],
      '製品版の上限を int.MaxValue にして >= で比べた': [['bool tooMany = false;', 'bool tooMany = count >= int.MaxValue;']],
      '製品版で 2 個だけ断った': [['bool tooMany = false;', 'bool tooMany = count == 2;']],
      'if 文と定数で書いた': [[trialBlock, `    const bool trial = true;
    string edition = trial ? "お試し版" : "製品版";
    bool tooMany = trial && count > 3;
`]],
      '製品版にも上限を付けた': [['bool tooMany = false;', 'bool tooMany = count > 3;']],
      '版の名前を決め打ちにした': [['string edition = "製品版";', 'string edition = "お試し版";']],
      // 採点が足す #define TRIAL とは別に自分でも書くと、2 回ともお試し版になる
      '自分で #define TRIAL を書いた': [['// 確かめる側(書き換えない)。採点では', '#define TRIAL\n// 確かめる側(書き換えない)。採点では']],
      'お試し版で 4 から 10 個だけ断った': [['count > 3', 'count is > 3 and <= 10']],
    },
    right: {
      'is > 3 で比べた': [['count > 3', 'count is > 3']],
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
      // 採点は、両方の版で期待どおりに動くかを確かめる。#if を使ったかまでは調べない
      '[Conditional("TRIAL")] で版を決めた': [[trialBlock, `    string edition = "製品版";
    bool tooMany = false;
    UseTrial(count, ref edition, ref tooMany);

    [System.Diagnostics.Conditional("TRIAL")]
    static void UseTrial(int count, ref string name, ref bool over)
    {
        name = "お試し版";
        over = count > 3;
    }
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
  'projects/ex2': {
    wrong: {
      'LangVersion を見なかった': [[chosenBlock, '']],
      '既定の版をいつも 14 にした': [[defaultSwitch, '    return 14;\n']],
      'LangVersion で版を下げられないとした': [['langVersion is int chosen', 'langVersion is int chosen && chosen >= 14']],
      'net9.0 で明示した C# 12 を無視した': [['langVersion is int chosen', 'langVersion is int chosen && framework != "net9.0"']],
      'Lock を C# の版で決めた': [[lockLine, 'return CSharpVersion(framework, langVersion) >= 13;']],
      'LangVersion を書くと Lock がないとした': [[lockLine, 'return langVersion is null && framework is "net9.0" or "net10.0";']],
      'Lock を .NET 10 だけにした': [[lockLine, 'return framework == "net10.0";']],
      'LangVersion を書いたらいつも 12 にした': [['return chosen;', 'return 12;']],
      '既定の版を .NET の番号から 1 つずれて計算した': [[defaultSwitch, '    return int.Parse(framework[3..^2]) + 3;\n']],
      // 書いた版を見ずに、TargetFramework ごとに決め打ちする
      'LangVersion を書いたら TargetFramework ごとに決め打ちした': [['return chosen;', 'return framework == "net9.0" ? 12 : 13;']],
      'net10.0 の既定を 13 にした': [['_ => 14,', '_ => 13,']],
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
      '既定の版を辞書で引いた': [[defaultSwitch, `    var defaults = new Dictionary<string, int>
    {
        ["net8.0"] = 12,
        ["net9.0"] = 13,
        ["net10.0"] = 14,
    };
    return defaults[framework];
`]],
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
      // ファイナライザーの道で印が false のまま残り、2 回目の RunLikeFinalizer でまた鍵を返す
      '印に disposing を入れた': [['を返す");\n        _disposed = true;', 'を返す");\n        _disposed = disposing;']],
      'Dispose から来たときだけ 2 回目を止めた': [['        if (_disposed) return;\n        if (disposing)', '        if (_disposed && disposing) return;\n        if (disposing)']],
      'disposing が false のときだけメモを閉じた': [['        if (disposing)\n        {\n            // ファイナライザー', '        if (!disposing)\n        {\n            // ファイナライザー']],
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
      '片付けの前に印を立てた': [[drawerBody, `        if (_disposed) return;
        _disposed = true;
        if (disposing)
        {
            _note.Dispose();
        }
        Console.WriteLine($"  鍵 {key} を返す");
        base.Dispose(disposing);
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
      '読み込んだ絵の写しを返した': [[remember + '\n        return picture;\n', remember + '\n        return picture with { };\n']],
      '読み込んだ直後に写しを作った': [['Picture picture = Load(name);', 'Picture picture = Load(name) with { };']],
      // 棚に名前が残っている、Forget の後の読み込み直しだけ写しにする
      'Forget の後に読み直した絵だけ写しにした': [['Picture picture = Load(name);', `Picture picture = Load(name);
        if (_shelf.ContainsKey(name)) picture = picture with { };`]],
      '片付けられていたら Load を使わずに作り直した': [[getBody, `        if (_shelf.TryGetValue(name, out var weak))
        {
            if (weak.TryGetTarget(out Picture? kept))
            {
                Console.WriteLine($"使い回す: {name}");
                return kept;
            }
            Console.WriteLine($"読み込む: {name}");
            var again = new Picture(name);
            weak.SetTarget(again);
            return again;
        }
        Console.WriteLine($"読み込む: {name}");
        Picture picture = Load(name);
        _shelf[name] = new WeakReference<Picture>(picture);
        return picture;
`]],
      '使い回すときも Load した': [['            return kept;\n', '            Load(name);\n            return kept;\n']],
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
    // 絵を強く持つ別のリストを足しても、確かめる側の Forget は棚の弱い参照だけを空にするので、出力は変わらない
    undetected: {
      '別のリストにも絵を強く持った': [
        ['    readonly Dictionary<string, WeakReference<Picture>> _shelf = new();\n',
          '    readonly Dictionary<string, WeakReference<Picture>> _shelf = new();\n    readonly List<Picture> _all = new();\n'],
        [remember, `_all.Add(picture);
        ${remember}`],
      ],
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
      '番号を <= で比べた': [[seatEquals, 'public bool Equals(Seat other) => Row == other.Row && Number <= other.Number;']],
      '否定の書き換えを間違えた': [[seatEquals, 'public bool Equals(Seat other) => !(Row != other.Row || Number == other.Number);']],
      '列を >= で比べた': [[seatEquals, 'public bool Equals(Seat other) => Row >= other.Row && Number == other.Number;']],
      '列の差が 1 以内なら同じとした': [[seatEquals, 'public bool Equals(Seat other) => Math.Abs(Row - other.Row) <= 1 && Number == other.Number;']],
    },
    // int を object として渡すので箱はできるが、Seat の Equals(object?) は呼ばないので数に出ない
    undetected: {
      'object.Equals で列と番号を比べた': [[seatEquals, 'public bool Equals(Seat other) => object.Equals(Row, other.Row) && object.Equals(Number, other.Number);']],
    },
    right: {
      'IEquatable<Seat>.Equals を明示的に実装した': [[seatEquals, 'bool IEquatable<Seat>.Equals(Seat other) => Row == other.Row && Number == other.Number;']],
      'int の Equals で比べた': [[seatEquals, 'public bool Equals(Seat other) => Row.Equals(other.Row) && Number.Equals(other.Number);']],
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

/** `exN.variants.json` があれば、その動かし方の一覧。なければ undefined。 */
function variantsOf(folder, exercise) {
  try {
    return parseVariants(readFileSync(new URL(`${exercise}.variants.json`, folders[folder]), 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  }
}

/**
 * 答案を登録し、採点する関数を返す。動かし方の一覧があれば、画面の採点と同じく、
 * 動かし方ごとに先頭へ #define を足した別の答案として動かし、出力を見出し付きでつないで比べる。
 */
function addAnswer(variants, source) {
  const load = async () => typeof source === 'function' ? source() : source;
  const parts = (variants ?? [undefined]).map((variant) =>
    batch.add(async () => variant ? variantSource(await load(), variant) : load()));
  return async (expected) => {
    const results = [];
    for (const part of parts) {
      const build = await part.build();
      assert.ok(build.ok, build.log);
      const result = await part.run();
      assert.equal(result.timedOut, false, '終わらない答案です。');
      results.push(result);
    }
    const stdout = variants ? joinVariantOutputs(variants, results.map((result) => result.stdout)) : results[0].stdout;
    const ok = results.every((result) => result.ok);
    return { ok, stdout, log: results.map((result) => result.log).join('\n'), correct: ok && gradeOutput(expected, stdout).correct };
  };
}

before(() => batch.compile());
after(() => batch.cleanup());

describe('演習の答案', { concurrency: 4 }, () => {
  for (const [key, { wrong, right, undetected = {} }] of Object.entries(exercises)) {
    const [folder, exercise] = key.split('/');
    const variants = variantsOf(folder, exercise);
    const expected = () => read(folder, `${exercise}.out`);
    const solutionText = () => read(folder, `${exercise}.cs`);
    const answers = { '解答': [], ...right };
    for (const [name, edits] of Object.entries(answers)) {
      const grade = addAnswer(variants, async () => rewrite(await solutionText(), edits));
      test(`${key}: ${name === '解答' ? '解答は合格' : `別解も合格 — ${name}`}`, async () => {
        const result = await grade(await expected());
        assert.ok(result.correct, result.log);
      });
    }
    const starter = addAnswer(variants, () => read(folder, `${exercise}.starter.cs`));
    test(`${key}: 初期コードは不合格`, async () => {
      assert.equal((await starter(await expected())).correct, false);
    });
    for (const [name, edits] of Object.entries(wrong)) {
      const grade = addAnswer(variants, async () => rewrite(await solutionText(), edits));
      test(`${key}: 不合格になる — ${name}`, async () => {
        const result = await grade(await expected());
        assert.equal(result.correct, false, 'この間違いでも合格します。違いが出力に表れる入力を選んでください。');
        // 例外で止まったときだけ、正常に終わらなくてよい。
        if (!result.ok) assert.match(result.log, /Unhandled exception/, result.log);
      });
    }
    for (const [name, edits] of Object.entries(undetected)) {
      const grade = addAnswer(variants, async () => rewrite(await solutionText(), edits));
      test(`${key}: 採点では見分けられない(本文に書いた) — ${name}`, async () => {
        const result = await grade(await expected());
        assert.ok(result.correct, '見分けられるようになりました。本文の「採点では見分けられない書き方」を直し、wrong に移してください。');
      });
    }
  }
});
