// 「関数型と LINQ」「非同期とリソース」の演習 45 問(`code/functional-and-linq/**/exN.*`、
// `code/async-and-resources/**/exN.*`)を実際に動かして採点する。
// 初期コードとよくある間違いは必ず不合格、解答と別の正しい書き方は合格になることを確かめる。
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createProcessor } from '@mdx-js/mdx';
import remarkFrontmatter from 'remark-frontmatter';
import { gradeOutput, normalizeOutput } from '../src/lib/grading.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const codeRoot = path.join(root, 'code');
const docsRoot = path.join(root, 'src/content/docs');
const sections = ['functional-and-linq', 'async-and-resources'];
// 答案を決まった場所に書くと、2 回目からは前回のビルドが使われて速い。
const workspace = path.join(root, 'node_modules/.cache/func-async-exercises');
const concurrency = Math.min(availableParallelism(), 8);
/** 演習の id の、番号より前の部分。学習の記録に残るので、変えない。 */
const idPrefixes = {
  'functional-and-linq/01-delegates-and-lambdas': 'fl-delegates-',
  'functional-and-linq/02-events': 'fl-events-',
  'functional-and-linq/03-extension-methods': 'fl-ext-',
  'functional-and-linq/04-iterators': 'fl-iter-',
  'functional-and-linq/05-linq-basics': 'fl-linq1-',
  'functional-and-linq/06-linq-advanced': 'fl-linq2-',
  'async-and-resources/01-dispose-and-using': 'dispose-',
  'async-and-resources/02-async-await': 'async-',
  'async-and-resources/03-async-streams-and-cancellation': 'stream-',
};
const lessons = Object.keys(idPrefixes);
const exercises = lessons.flatMap((lesson) => [1, 2, 3, 4, 5].map((number) => `${lesson}/ex${number}`));
const short = (exercise) => exercise.replace(/^(functional-and-linq|async-and-resources)\//, '');

/**
 * 解答を書き換えて、別の答案を作る。`[元の文字列, 新しい文字列]` を順に当てる。
 * 見つかった場所をすべて置き換える。
 */
function rewrite(solution, edits) {
  return edits.reduce((source, [from, to]) => {
    assert.ok(source.includes(from), `解答に「${from}」がありません。`);
    return source.replaceAll(from, () => to);
  }, solution);
}

/** 書き換えても解答と同じなら、何も確かめていないので止める。 */
function rewriteAnswer(solution, edits) {
  const rewritten = rewrite(solution, edits);
  assert.notEqual(rewritten, solution, '書き換えた答案が、解答と同じです。');
  return rewritten;
}

// 何度も使う、解答の中のまとまり。
const counterFire = '        if (Value == limit)\n        {\n            ReachedLimit?.Invoke(this, new LimitEventArgs(limit));\n        }';
const stockSet = '        if (count == _count) return;\n        int old = _count;\n        _count = count;\n        OnChanged(new StockChangedEventArgs(item, old, count));';
const truncateBody = 'public static string Truncate(this string s, int maxLength) =>\n        s.Length <= maxLength ? s : s.Substring(0, maxLength) + "...";';
const palindromeLoop = '                for (int i = 0; i < s.Length / 2; i++)\n                {\n                    if (s[i] != s[s.Length - 1 - i]) return false;\n                }';
const lastMatchBody = '        T result = fallback;\n        foreach (T item in source)\n        {\n            if (match(item))\n            {\n                result = item;\n            }\n        }\n        return result;';
const countdownLoop = '    for (int i = n; i >= 1; i--)\n    {\n        Console.WriteLine($"数える: {i}");\n        yield return i;\n    }';
const nonEmptyLoop = '    foreach (string w in source)\n    {\n        if (w != "") yield return w;\n    }';
const fitsLoop = '    long total = 0;\n    foreach (int value in source)\n    {\n        if (total + value > limit) yield break;\n        total += value;\n        yield return value;\n    }';
const powersBody = '    int value = 1;\n    while (true)\n    {\n        yield return value;\n        value *= 2;\n    }';
const fitsBody = '        if (total + value > limit) yield break;\n        total += value;\n        yield return value;';
const ticketsLoop = '    for (int i = 1; i <= count; i++)\n    {\n        Console.WriteLine($"作る: {i}");\n        yield return i;\n    }';
const joinExpression = 'customers.Join(\n    orders,\n    c => c.Id,\n    o => o.CustomerId,\n    (c, o) => $"{c.Name}: {o.Item}")';
const doorUsing = '    using (var door = new Door())\n    {\n        Console.WriteLine("中に入る");\n        if (forgot) throw new InvalidOperationException("忘れ物");\n    }';
const trays = '    using var a = new Tray("A");\n    using var b = new Tray("B");\n    using var c = new Tray("C");';
const panBlock = '    {\n        using var pan = new Burner("フライパン");\n        Console.WriteLine("野菜を炒める");\n    }';
const doubleTry = '        int value = await DoubleAsync(text);\n        Console.WriteLine($"{text} -> {value}");';
const firstReply = '    Task<string> first = await Task.WhenAny(a, b);\n    return await first;';
const squaresLoop = '    await foreach (var (n, square) in SquaresAsync(count))\n    {\n        Console.WriteLine($"{n} -> {square}");\n    }';
const evensLoop = '    for (int n = 2; n <= max; n += 2)\n    {\n        await rest();\n        yield return n;\n    }';
const packCheck = '        if (token.IsCancellationRequested) return $"{i - 1} 箱で中止";\n        Console.WriteLine($"{i} 箱目を詰めた");\n        onPacked(i);';
const sendBody = '    await using var upload = new Upload(name);\n    Console.WriteLine($"{name} を送る");\n    check();';
const brewBody = '    Console.WriteLine($"{tea}: お湯を沸かし始める");\n    await boil();';
const traysWork = trays + '\n    Console.WriteLine($"{label}の処理");\n    step();';
// 合図の Task の続きを、SetResult を呼んだ流れの中では動かさず、後回しにする作り方。
// 続きがすぐ動くかどうかに頼らずに採点できることを、こちらの作り方でも確かめる。
const laterContinuations = ['new TaskCompletionSource<string>()', 'new TaskCompletionSource<string>(TaskCreationOptions.RunContinuationsAsynchronously)'];
const firstReplyYield = '    Task<string> first = await Task.WhenAny(a, b);\n    await Task.Yield();\n    return await first;';
const bothAfterAny = ['    return await first;', '    await Task.WhenAll(a, b);\n    return await first;'];

/**
 * 名前: 置き換えの一覧。1 組だけのときも配列の配列で書く。
 * 間違いはどれもコンパイルでき、必ず終わる答案にする(終わらない答案は、採点の前に時間切れになる)。
 * event・IDisposable・IAsyncDisposable などの書き忘れは、下の compileErrors で確かめる。
 */
const mistakes = {
  'functional-and-linq/01-delegates-and-lambdas/ex1': {
    '2 を足した': [['x => x * 3', 'x => x + 2']],
    '2 乗した': [['x => x * 3', 'x => x * x']],
    'マイナスを消してから 3 倍した': [['x => x * 3', 'x => Math.Abs(x) * 3']],
    'いつも 3 を返した': [['x => x * 3', 'x => 3']],
  },
  'functional-and-linq/01-delegates-and-lambdas/ex2': {
    '倍率をいつも 3 にした': [['return x => x * factor;', 'return x => x * 3;']],
    '掛けずに足した': [['return x => x * factor;', 'return x => x + factor;']],
    '倍率だけを返した': [['return x => x * factor;', 'return x => factor;']],
    '倍率を 2 回掛けた': [['return x => x * factor;', 'return x => x * factor * factor;']],
  },
  'functional-and-linq/01-delegates-and-lambdas/ex3': {
    '順番を逆にした': [['return x => second(first(x));', 'return x => first(second(x));']],
    '2 つ目だけを呼んだ': [['return x => second(first(x));', 'return x => second(x);']],
    '1 つ目だけを呼んだ': [['return x => second(first(x));', 'return x => first(x);']],
    '1 つ目を 2 回呼んだ': [['return x => second(first(x));', 'return x => first(first(x));']],
  },
  'functional-and-linq/01-delegates-and-lambdas/ex4': {
    '3000 円ちょうどを無料にしなかった': [['total >= 3000', 'total > 3000']],
    '1000 円ちょうどを 300 円にしなかった': [['total >= 1000', 'total > 1000']],
    '調べる順番を逆にした': [['    if (total >= 3000) return 0;\n    if (total >= 1000) return 300;', '    if (total >= 1000) return 300;\n    if (total >= 3000) return 0;']],
    '300 円の段を書き忘れた': [['    if (total >= 1000) return 300;\n', '']],
    '最後をいつも 300 円にした': [['    return 500;', '    return 300;']],
  },
  'functional-and-linq/01-delegates-and-lambdas/ex5': {
    'ループ変数 i をそのまま使った': [['$"{number} 番の方どうぞ"', '$"{i} 番の方どうぞ"']],
    'コピーする変数をループの外に置いた': [['List<Func<string>> calls = [];\nfor (int i = 1; i <= 4; i++)\n{\n    int number = i;', 'List<Func<string>> calls = [];\nint number = 0;\nfor (int i = 1; i <= 4; i++)\n{\n    number = i;']],
    '1 ずれた番号をコピーした': [['int number = i;', 'int number = i + 1;']],
    '4 番を作らなかった': [['i <= 4', 'i < 4']],
    // 逆の順に呼ぶので、呼ぶたびに 1 つの変数を増やす書き方は 1、2、3、4 の順になってしまう。
    '1 つの変数を呼ぶたびに増やした': [['for (int i = 1; i <= 4; i++)\n{\n    int number = i;\n    calls.Add(() => $"{number} 番の方どうぞ");\n}', 'int number = 0;\nfor (int i = 1; i <= 4; i++)\n{\n    calls.Add(() => $"{++number} 番の方どうぞ");\n}']],
  },

  'functional-and-linq/02-events/ex1': {
    '2 回登録した': [['door.Opened += (sender, e) => Console.WriteLine("ドアが開いた");', 'door.Opened += (sender, e) => Console.WriteLine("ドアが開いた");\ndoor.Opened += (sender, e) => Console.WriteLine("ドアが開いた");']],
    '登録せずに、その場で表示した': [['door.Opened += (sender, e) => Console.WriteLine("ドアが開いた");', 'Console.WriteLine("ドアが開いた");']],
    '表示する文が違う': [['Console.WriteLine("ドアが開いた")', 'Console.WriteLine("ドアを開けた")']],
  },
  'functional-and-linq/02-events/ex2': {
    '上限を超えても知らせ続けた': [['Value == limit', 'Value >= limit']],
    '上限の倍数のたびに知らせた': [['Value == limit', 'Value % limit == 0']],
    '条件を調べずに毎回知らせた': [[counterFire, '        ReachedLimit?.Invoke(this, new LimitEventArgs(limit));']],
    '運ぶ上限の値が違う': [['new LimitEventArgs(limit)', 'new LimitEventArgs(5)']],
    // 知らせを受けた時点の Value を表示するので、1 回遅れて知らせると値がずれ、上限 5 では知らせが来ない。
    '上限を 1 つ過ぎてから知らせた': [['Value == limit', 'Value == limit + 1']],
    '増やす前に知らせた': [['        Value++;\n' + counterFire, counterFire.replace('Value == limit', 'Value + 1 == limit') + '\n        Value++;']],
  },
  'functional-and-linq/02-events/ex3': {
    '記録のほうを外した': [['news.Published -= reader;', 'news.Published -= archive;']],
    '同じ形の新しいラムダ式を外そうとした': [['news.Published -= reader;', 'news.Published -= (sender, title) => Console.WriteLine($"読者: {title}");']],
    '両方とも外した': [['news.Published -= reader;', 'news.Published -= reader;\nnews.Published -= archive;']],
    '2 本目の前に外した': [['news.Publish("速報 2");\n\nnews.Published -= reader;', 'news.Published -= reader;\nnews.Publish("速報 2");\n']],
    '外し忘れた': [['news.Published -= reader;\n', '']],
  },
  'functional-and-linq/02-events/ex4': {
    '変わらないときも知らせた': [['        if (count == _count) return;\n', '']],
    '前の値を覚える前に書き換えた': [['        int old = _count;\n        _count = count;', '        _count = count;\n        int old = _count;']],
    '前と後を逆に渡した': [['new StockChangedEventArgs(item, old, count)', 'new StockChangedEventArgs(item, count, old)']],
    '変わったときに止めた': [['if (count == _count) return;', 'if (count != _count) return;']],
    // 知らせを受けた側が Count を読むので、書き換える前に知らせると前の数が見えてしまう。
    '書き換える前に知らせた': [[stockSet, '        if (count == _count) return;\n        int old = _count;\n        OnChanged(new StockChangedEventArgs(item, old, count));\n        _count = count;']],
  },
  'functional-and-linq/02-events/ex5': {
    // event を付けたままでは = が書けない(compileErrors で確かめる)。付け忘れると、上書きで受付が消える。
    'event を付けず、2 つ目を = で入れた': [['public event EventHandler? Rang;', 'public EventHandler? Rang;'], ['bell.Rang += (sender, e) => Console.WriteLine("記録', 'bell.Rang = (sender, e) => Console.WriteLine("記録']],
    '登録する順番を逆にした': [['bell.Rang += (sender, e) => Console.WriteLine("受付: 玄関へ向かう");\nbell.Rang += (sender, e) => Console.WriteLine("記録: 呼び鈴が鳴った");', 'bell.Rang += (sender, e) => Console.WriteLine("記録: 呼び鈴が鳴った");\nbell.Rang += (sender, e) => Console.WriteLine("受付: 玄関へ向かう");']],
    '記録を登録し忘れた': [['bell.Rang += (sender, e) => Console.WriteLine("記録: 呼び鈴が鳴った");\n', '']],
  },

  'functional-and-linq/03-extension-methods/ex1': {
    '余りが 1 かで調べた': [['n % 2 == 0', 'n % 2 == 1']],
    '余りが 1 でないかで調べた': [['n % 2 == 0', 'n % 2 != 1']],
    '0 を偶数にしなかった': [['n % 2 == 0', 'n % 2 == 0 && n != 0']],
    '2 で割った商で調べた': [['n % 2 == 0', 'n / 2 == 0']],
  },
  'functional-and-linq/03-extension-methods/ex2': {
    'ちょうどの長さでも切った': [['s.Length <= maxLength', 's.Length < maxLength']],
    'いつも ... を付けた': [['s.Length <= maxLength ? s : s.Substring(0, maxLength) + "..."', 's.Substring(0, Math.Min(s.Length, maxLength)) + "..."']],
    '... を付け忘れた': [['s.Substring(0, maxLength) + "..."', 's.Substring(0, maxLength)']],
    '1 文字少なく切った': [['s.Substring(0, maxLength)', 's.Substring(0, maxLength - 1)']],
  },
  'functional-and-linq/03-extension-methods/ex3': {
    '違ったときに true を返した': [['return false;', 'return true;']],
    'いつも最後の文字と比べた': [['s[s.Length - 1 - i]', 's[s.Length - 1]']],
    '最後に false を返した': [['                return true;', '                return false;']],
    '先頭と末尾だけを比べた': [['i < s.Length / 2', 'i < 1']],
  },
  'functional-and-linq/03-extension-methods/ex4': {
    '最初に見つかったところで止めた': [['                result = item;\n', '                result = item;\n                break;\n']],
    '条件を調べずに入れ替えた': [['            if (match(item))\n            {\n                result = item;\n            }', '            result = item;']],
    '見つからないときに型の既定値を返した': [['T result = fallback;', 'T result = default!;']],
    '条件に合わないものを選んだ': [['if (match(item))', 'if (!match(item))']],
    '先頭を飛ばして調べた': [['foreach (T item in source)', 'foreach (T item in source.Skip(1))']],
    '空のときに型の既定値を返した': [['        T result = fallback;\n', '        if (!source.Any()) return default!;\n        T result = fallback;\n']],
  },
  'functional-and-linq/03-extension-methods/ex5': {
    '* を 1 つ多く付けた': [['i < s.Length - 4', 'i < s.Length - 3']],
    '先頭の 4 文字を残した': [['s.Substring(s.Length - 4)', 's.Substring(0, 4)']],
    '4 文字以下のときも隠そうとした': [['                if (s.Length <= 4) return s;\n', '']],
    '残す部分も * にした': [['return stars + s.Substring(s.Length - 4);', 'return stars + "****";']],
  },

  'functional-and-linq/04-iterators/ex1': {
    '0 まで返した': [['i >= 1', 'i >= 0']],
    '1 を返さなかった': [['i >= 1', 'i > 1']],
    '小さい順に返した': [['for (int i = n; i >= 1; i--)', 'for (int i = 1; i <= n; i++)']],
    '1 つ少ないところから数えた': [['int i = n;', 'int i = n - 1;']],
    '先にリストへ全部数えた': [[countdownLoop, '    List<int> counted = [];\n    for (int i = n; i >= 1; i--)\n    {\n        Console.WriteLine($"数える: {i}");\n        counted.Add(i);\n    }\n    return counted;']],
    '渡したあとで表示した': [['        Console.WriteLine($"数える: {i}");\n        yield return i;', '        yield return i;\n        Console.WriteLine($"数える: {i}");']],
  },
  'functional-and-linq/04-iterators/ex2': {
    '空白 1 文字も取り除いた': [['w != ""', 'w.Trim() != ""']],
    '空文字列だけを返した': [['w != ""', 'w == ""']],
    '2 文字以上だけにした': [['w != ""', 'w.Length > 1']],
    '何も取り除かなかった': [['if (w != "") yield return w;', 'yield return w;']],
    // 全部を先に読むと、止めたあとの所で例外が起きる。
    '先にリストへ全部集めた': [[nonEmptyLoop, '    List<string> kept = [];\n    foreach (string w in source)\n    {\n        if (w != "") kept.Add(w);\n    }\n    return kept;']],
  },
  'functional-and-linq/04-iterators/ex3': {
    '2 ずつ足した': [['value *= 2;', 'value += 2;']],
    '2 から始めた': [['int value = 1;', 'int value = 2;']],
    '先に 2 倍してから返した': [['        yield return value;\n        value *= 2;', '        value *= 2;\n        yield return value;']],
    '3 倍した': [['value *= 2;', 'value *= 3;']],
    '100 未満だけ作った': [['    while (true)\n', '    while (value < 100)\n']],
    // 1000 未満で作るのをやめると、確かめる側の break より先に終わるので、止めた値の 1024 が来ない。
    '1000 未満だけ作った': [['    while (true)\n', '    while (value < 1000)\n']],
  },
  'functional-and-linq/04-iterators/ex4': {
    '入らない値を飛ばして続けた': [['yield break;', 'continue;']],
    'ちょうど上限でも止めた': [['total + value > limit', 'total + value >= limit']],
    '返してから調べた': [[fitsBody, '        total += value;\n        yield return value;\n        if (total > limit) yield break;']],
    '合計に足し忘れた': [['        total += value;\n', '']],
    '1 つの値だけを上限と比べた': [['total + value > limit', 'value > limit']],
    // int.MaxValue に 1 を足すと、int の合計はマイナスに回り込み、上限を超えたと分からない。
    '合計を int で数えた': [['long total = 0;', 'int total = 0;']],
    // 0 は足しても合計が増えないので、[3, 0, 4, 0, 1] の上限 7 では 2 つ目の 0 まで渡す。
    '0 が来たら止めた': [['if (total + value > limit) yield break;', 'if (value <= 0 || total + value > limit) yield break;']],
    // 全部を先に集めると、財布から出す表示が、受け取った表示より先にまとめて出る。
    '先にリストへ全部集めた': [[fitsLoop, '    List<int> fits = [];\n    long total = 0;\n    foreach (int value in source)\n    {\n        if (total + value > limit) break;\n        total += value;\n        fits.Add(value);\n    }\n    return fits;']],
  },
  'functional-and-linq/04-iterators/ex5': {
    '渡したあとで表示した': [['        Console.WriteLine($"作る: {i}");\n        yield return i;', '        yield return i;\n        Console.WriteLine($"作る: {i}");']],
    '先にリストへ全部作った': [[ticketsLoop, '    List<int> made = [];\n    for (int i = 1; i <= count; i++)\n    {\n        Console.WriteLine($"作る: {i}");\n        made.Add(i);\n    }\n    return made;']],
    '0 から作った': [['int i = 1;', 'int i = 0;']],
    '最後の 1 枚を作らなかった': [['i <= count', 'i < count']],
  },

  'functional-and-linq/05-linq-basics/ex1': {
    '60 点ちょうどを落とした': [['s >= 60', 's > 60']],
    '不合格のほうを選んだ': [['s >= 60', 's < 60']],
    '59 点も入れた': [['s >= 60', 's >= 59']],
    '100 点を落とした': [['s >= 60', 's >= 60 && s < 100']],
    // 確かめる側が、あとで scores に点数を足す。先に保存すると、足した 61 点が選ばれない。
    'すぐに ToList で保存した': [['scores.Where(s => s >= 60);', 'scores.Where(s => s >= 60).ToList();']],
  },
  'functional-and-linq/05-linq-basics/ex2': {
    '長さだけで並べた': [['.ThenBy(w => w, StringComparer.Ordinal)', '']],
    '同じ長さを逆の順にした': [['.ThenBy(w => w, StringComparer.Ordinal)', '.ThenByDescending(w => w, StringComparer.Ordinal)']],
    '2 回目も OrderBy にした': [['.ThenBy(', '.OrderBy(']],
    '長い順にした': [['words.OrderBy(w => w.Length)', 'words.OrderByDescending(w => w.Length)']],
  },
  'functional-and-linq/05-linq-basics/ex3': {
    '1000 円ちょうどを落とした': [['o.Amount >= 1000', 'o.Amount > 1000']],
    '安い順にした': [['big.OrderByDescending(o => o.Amount)', 'big.OrderBy(o => o.Amount)']],
    '3 件取った': [['Take(2)', 'Take(3)']],
    '全部の注文を合計した': [['big.Sum(o => o.Amount)', 'orders.Sum(o => o.Amount)']],
  },
  'functional-and-linq/05-linq-basics/ex4': {
    '30 分ちょうどを長い待ちにしなかった': [['w >= 30', 'w > 30']],
    '見つからないときの値を渡さなかった': [['waits.FirstOrDefault(w => w >= 30, -1)', 'waits.FirstOrDefault(w => w >= 30)']],
    '最後に見つかったものを選んだ': [['waits.FirstOrDefault(', 'waits.LastOrDefault(']],
    '全部を調べるのに Any を使った': [['waits.All(w => w < 60)', 'waits.Any(w => w < 60)']],
    '60 分ちょうども短いとした': [['w < 60', 'w <= 60']],
    '空きを All で調べた': [['waits.Any(w => w == 0)', 'waits.All(w => w == 0)']],
    '並べ替えてから最初を選んだ': [['waits.FirstOrDefault(w => w >= 30, -1)', 'waits.OrderBy(w => w).FirstOrDefault(w => w >= 30, -1)']],
    // 空の並びでは First が例外を投げる。12, 65, 31 では先頭の 12 だけを見てしまう。
    '先頭だけを 60 分と比べた': [['waits.All(w => w < 60)', 'waits.First() < 60']],
    '60 分ちょうどがないかだけを調べた': [['waits.All(w => w < 60)', '!waits.Any(w => w == 60)']],
    // ほかの並びでは 3 つとも同じ答えになる。境目のすぐそばの [29, 1, 59] で、3 つとも違いが出る。
    '境目を 3 つとも 1 つずらした': [['w >= 30', 'w >= 29'], ['w == 0', 'w <= 1'], ['w < 60', 'w < 59']],
  },
  'functional-and-linq/05-linq-basics/ex5': {
    'ページ番号をそのまま掛けた': [['(long)(page - 1) * size', '(long)page * size']],
    '先に取ってから飛ばした': [['items.Skip((int)offset).Take(size)', 'items.Take(size).Skip((int)offset)']],
    '飛ばす数に size を掛け忘れた': [['(long)(page - 1) * size', '(long)(page - 1)']],
    'いつも 3 曲取った': [['Take(size)', 'Take(3)']],
    // (int.MaxValue - 1) * 4 は int に収まらず -8 に回り込むので、Skip が何も飛ばさない。
    '飛ばす数を int のまま掛けた': [['long offset = (long)(page - 1) * size;', 'int offset = (page - 1) * size;']],
  },
  'functional-and-linq/06-linq-advanced/ex1': {
    '並べ替えなかった': [['.OrderBy(g => g.Key)', '']],
    '逆の順に並べた': [['.OrderBy(g => g.Key)', '.OrderByDescending(g => g.Key)']],
    '最後の文字でまとめた': [['w => w[0]', 'w => w[w.Length - 1]']],
    '並べたあと 2 つだけにした': [['.OrderBy(g => g.Key)', '.OrderBy(g => g.Key).Take(2)']],
  },
  'functional-and-linq/06-linq-advanced/ex2': {
    '辞書を作る前に番号を並べ替えた': [['var dict = ids.Zip(names)', 'var dict = ids.Order().Zip(names)']],
    '表示する前に番号を並べ替えた': [['in ids.Zip(names))', 'in ids.Order().Zip(names))']],
    '名前を 1 つずらした': [['var dict = ids.Zip(names)', 'var dict = ids.Zip(names.Skip(1))']],
    '名前と番号を逆に表示した': [['$"{id}={name}"', '$"{name}={id}"']],
    '101 の名前だけを書き換えた': [['p => p.Second)', 'p => p.First == 101 ? "冬" : p.Second)']],
  },
  'functional-and-linq/06-linq-advanced/ex3': {
    '2 人ちょうどのチームを落とした': [['t.Members.Length >= 2', 't.Members.Length > 2']],
    '1 人のチームも入れた': [['t.Members.Length >= 2', 't.Members.Length >= 1']],
    'メンバーの代わりにチーム名を並べた': [['teams.SelectMany(t => t.Members)', 'teams.Select(t => t.Name)']],
    '名前の代わりに先頭のメンバーを並べた': [['Select(t => t.Name)', 'Select(t => t.Members[0])']],
    // 確かめる側が、あとで白のチームを足す。先に保存すると、白のメンバーと名前が入らない。
    'メンバーをすぐに ToList で保存した': [['teams.SelectMany(t => t.Members);', 'teams.SelectMany(t => t.Members).ToList();']],
    'チームの名前をすぐに ToList で保存した': [['.Select(t => t.Name);', '.Select(t => t.Name).ToList();']],
  },
  'functional-and-linq/06-linq-advanced/ex4': {
    '注文の側から結び付けた': [[joinExpression, 'orders.Join(\n    customers,\n    o => o.CustomerId,\n    c => c.Id,\n    (o, c) => $"{c.Name}: {o.Item}")']],
    '番号を見ずに順番どおり組にした': [[joinExpression, 'customers.Zip(orders, (c, o) => $"{c.Name}: {o.Item}")']],
    '全部の組み合わせを作った': [[joinExpression, 'customers.SelectMany(c => orders, (c, o) => $"{c.Name}: {o.Item}")']],
    '顧客ごとに注文の数だけ数えた': [[joinExpression, 'customers.GroupJoin(orders, c => c.Id, o => o.CustomerId, (c, os) => $"{c.Name}: {os.Count()}")']],
  },
  'functional-and-linq/06-linq-advanced/ex5': {
    'ToList を付け忘れた': [['}).ToList();', '});']],
    'Select の前に ToList した': [['prices.Select(p =>', 'prices.ToList().Select(p =>'], ['}).ToList();', '});']],
    '先に 10 で割った': [['(long)p + p / 10', '(long)p / 10 * 11']],
    '数え忘れた': [['    calls++;\n', '']],
    // 200_000_000 * 11 は int に収まらないので、マイナスの値に回り込む。
    '11 倍してから 10 で割った': [['(long)p + p / 10', 'p * 11 / 10']],
    '110 倍してから 100 で割った': [['(long)p + p / 10', 'p * 110 / 100']],
    // 20 億円の税込み 22 億円はマイナスに回り込む。19 億円と 2 億円の税込みの合計では、Sum が例外を投げる。
    'long にせず int のまま足した': [['(long)p + p / 10', 'p + p / 10']],
    'int で足してから long にした': [['(long)p + p / 10', '(long)(p + p / 10)']],
  },

  'async-and-resources/01-dispose-and-using/ex1': {
    'using を使わず、最後に Dispose を呼んだ': [[doorUsing, '    var door = new Door();\n    Console.WriteLine("中に入る");\n    if (forgot) throw new InvalidOperationException("忘れ物");\n    door.Dispose();']],
    '入る前に表示した': [['    using (var door = new Door())\n    {\n        Console.WriteLine("中に入る");', '    Console.WriteLine("中に入る");\n    using (var door = new Door())\n    {']],
    'using を付け忘れた': [['using (var door = new Door())\n    {', 'var door = new Door();\n    {']],
    '開ける前に例外を出した': [[doorUsing, '    if (forgot) throw new InvalidOperationException("忘れ物");\n    using (var door = new Door())\n    {\n        Console.WriteLine("中に入る");\n    }']],
  },
  'async-and-resources/01-dispose-and-using/ex2': {
    'using を付け忘れた': [['using var ', 'var ']],
    '作る順番を逆にした': [[trays, '    using var c = new Tray("C");\n    using var b = new Tray("B");\n    using var a = new Tray("A");']],
    '取得する前に処理した': [[trays + '\n    Console.WriteLine($"{label}の処理");', '    Console.WriteLine($"{label}の処理");\n' + trays]],
    'C にだけ using を付け忘れた': [['using var c', 'var c']],
    // 2 回目は step が例外を投げるので、最後に並べた Dispose まで進まない。
    'using を使わず、最後に自分で Dispose した': [[traysWork, '    var a = new Tray("A");\n    var b = new Tray("B");\n    var c = new Tray("C");\n    Console.WriteLine($"{label}の処理");\n    step();\n    c.Dispose();\n    b.Dispose();\n    a.Dispose();']],
  },
  'async-and-resources/01-dispose-and-using/ex3': {
    '2 回目を止めなかった': [['        if (_disposed) return;\n', '']],
    '印を付け忘れた': [['        _disposed = true;\n', '']],
    '逆の条件で止めた': [['if (_disposed) return;', 'if (!_disposed) return;']],
    '印を付けてから調べた': [['        if (_disposed) return;\n        _disposed = true;', '        _disposed = true;\n        if (_disposed) return;']],
  },
  'async-and-resources/01-dispose-and-using/ex4': {
    '棚に戻し忘れた': [['        _shelf.Count++;\n', '']],
    '返すときも減らした': [['_shelf.Count++;', '_shelf.Count--;']],
    '返したことを表示し忘れた': [['        Console.WriteLine($"{_title} を返す");\n', '']],
    'いつも 2 冊に戻した': [['_shelf.Count++;', '_shelf.Count = 2;']],
    // 確かめる側が using の中で a.Dispose() を呼ぶので、2 回目を止めないと図鑑を 2 回返して 3 冊になる。
    '2 回目を止めなかった': [['        if (_disposed) return;\n', '']],
    '返した印を付け忘れた': [['        _disposed = true;\n', '']],
  },
  'async-and-resources/01-dispose-and-using/ex5': {
    '波かっこを付けなかった': [[panBlock, '    using var pan = new Burner("フライパン");\n    Console.WriteLine("野菜を炒める");']],
    '煮込むところまで波かっこに入れた': [['        Console.WriteLine("野菜を炒める");\n    }\n    Console.WriteLine("スープを煮込む");', '        Console.WriteLine("野菜を炒める");\n        Console.WriteLine("スープを煮込む");\n    }']],
    '鍋も波かっこの中に入れた': [['    using var pot = new Burner("鍋");\n    {', '    {\n        using var pot = new Burner("鍋");']],
    'フライパンを自分でも止めた': [['        Console.WriteLine("野菜を炒める");\n', '        Console.WriteLine("野菜を炒める");\n        pan.Dispose();\n']],
  },

  // 合図は確かめる側が出すので、.Wait() で止まって待つ答案は、合図が来ないまま終わらない。
  // 終わらない答案はここに入れられないので、.Result と .Wait() は本文で理由を説明する。
  'async-and-resources/02-async-await/ex1': {
    '待たなかった': [['    await wait();\n', '']],
    'await を付け忘れた': [['await wait();', 'wait();']],
    '待たずに、終わった Task で返した': [['    await wait();\n    return a + b;', '    return await Task.FromResult(a + b);']],
    '掛け算にした': [['return a + b;', 'return a * b;']],
    // 合図の前には終わらないが、渡された wait を呼ばないので「待ちに入る」が表示されない。
    'wait の代わりに自分で Task.Delay を待った': [['await wait();', 'await Task.Delay(10);']],
  },
  'async-and-resources/02-async-await/ex2': {
    '小さい順に渡した': [['WhenAll(t3, t1, t2)', 'WhenAll(t1, t2, t3)']],
    't2 を渡し忘れた': [['WhenAll(t3, t1, t2)', 'WhenAll(t3, t1)']],
    '同じ Task を 3 回渡した': [['WhenAll(t3, t1, t2)', 'WhenAll(t3, t3, t3)']],
    '結果を並べ替えた': [['int[] results = await Task.WhenAll(t3, t1, t2);', 'int[] results = (await Task.WhenAll(t3, t1, t2)).Order().ToArray();']],
  },
  'async-and-resources/02-async-await/ex3': {
    '違う種類の例外を受け止めた': [['catch (FormatException)', 'catch (OverflowException)']],
    'await を try の外に出した': [['    try\n    {\n        int value = await DoubleAsync(text);', '    int value = await DoubleAsync(text);\n    try\n    {']],
    '数の代わりに元の文字列を表示した': [['$"{text} -> {value}"', '$"{text} -> {text}"']],
    '受け止めたことを表示しなかった': [['        Console.WriteLine($"変換できません: {text}");\n', '']],
    'await の代わりに Result で待った': [['await DoubleAsync(text)', 'DoubleAsync(text).Result']],
  },
  'async-and-resources/02-async-await/ex4': {
    '待ってから沸かし始めた': [[brewBody, '    await boil();\n    Console.WriteLine($"{tea}: お湯を沸かし始める");']],
    '待たなかった': [['    await boil();\n', '']],
    'await を付け忘れた': [['await boil();', 'boil();']],
    'いつも緑茶を返した': [['return tea;', 'return "緑茶";']],
    // カップを出す前に戻るが、渡された boil を呼ばないので「やかんを火にかけた」が表示されない。
    'boil の代わりに自分で Task.Delay を待った': [['await boil();', 'await Task.Delay(10);']],
  },
  'async-and-resources/02-async-await/ex5': {
    'いつも b を返した': [['return await first;', 'return await b;']],
    'いつも a を返した': [['return await first;', 'return await a;']],
    '両方を待って先頭を返した': [[firstReply, '    string[] both = await Task.WhenAll(a, b);\n    return both[0];']],
    '先に終わらなかったほうを返した': [['return await first;', 'return first == a ? await b : await a;']],
    // 確かめる側は、先に届いた返事で決まるのを待ってから(両方を待つ答案は 1 秒で見切る)、遅いほうを失敗で届ける。
    // 両方を待つ答案は、その失敗を投げ直して止まる。どの答案も終わる。
    'WhenAny のあとで、両方を待った': [bothAfterAny],
    '続きを後回しにする合図で、WhenAny のあとで両方を待った': [laterContinuations, bothAfterAny],
    // 遅いほうの失敗を受け止めれば止まらないが、1 秒待っても決まらないので「遅い店を待ってしまった」が表示される。
    '両方を待ち、失敗を受け止めてから、うまくいったほうを返した': [[firstReply, '    try\n    {\n        await Task.WhenAll(a, b);\n    }\n    catch (InvalidOperationException)\n    {\n    }\n    return a.IsCompletedSuccessfully ? await a : await b;']],
    'a を待ち、失敗したら b を返した': [[firstReply, '    try\n    {\n        return await a;\n    }\n    catch (InvalidOperationException)\n    {\n        return await b;\n    }']],
  },
  'async-and-resources/03-async-streams-and-cancellation/ex1': {
    '数と 2 乗を逆に表示した': [['$"{n} -> {square}"', '$"{square} -> {n}"']],
    'いつも 3 個取り出した': [['SquaresAsync(count)', 'SquaresAsync(3)']],
    '1 つ目で止めた': [['        Console.WriteLine($"{n} -> {square}");\n', '        Console.WriteLine($"{n} -> {square}");\n        break;\n']],
    '1 つ少なく取り出した': [['SquaresAsync(count)', 'SquaresAsync(count - 1)']],
  },
  'async-and-resources/03-async-streams-and-cancellation/ex2': {
    '上限ちょうどを落とした': [['n <= max', 'n < max']],
    '0 から始めた': [['int n = 2;', 'int n = 0;']],
    '1 ずつ進めた': [['n += 2', 'n++']],
    '集めずに最後の 1 つだけを残した': [['        values.Add(value);\n', '        values.Clear();\n        values.Add(value);\n']],
    // await がないと、合図を待たずに最後まで進むので、合図の前に集め終わってしまう。
    '一休みを await しなかった': [['await rest();', 'rest();']],
    // 確かめる側が rest の呼ばれた回数と、受け取った値を順に表示するので、待ちと受け取りの並びが崩れる。
    '渡してから一休みした': [['        await rest();\n        yield return n;', '        yield return n;\n        await rest();']],
    '最初の 1 回だけ一休みした': [['        await rest();\n', '        if (n == 2) await rest();\n']],
    'rest の代わりに自分で Task.Delay を待った': [['await rest();', 'await Task.Delay(5);']],
  },
  'async-and-resources/03-async-streams-and-cancellation/ex3': {
    // 止める値を外す間違い(n == 0 など)は終わらないので、ここには入れない。
    '1 つ手前でキャンセルした': [['n == stop', 'n == stop - 1']],
    'キャンセルせずに break した': [['if (n == stop) cts.Cancel();', 'if (n == stop) break;']],
    'キャンセルしてすぐ break した': [['if (n == stop) cts.Cancel();', 'if (n == stop)\n            {\n                cts.Cancel();\n                break;\n            }']],
    '1 つ先でキャンセルした': [['n == stop', 'n == stop + 1']],
  },
  'async-and-resources/03-async-streams-and-cancellation/ex4': {
    '詰めてから調べた': [['        if (token.IsCancellationRequested) return $"{i - 1} 箱で中止";\n        Console.WriteLine($"{i} 箱目を詰めた");', '        Console.WriteLine($"{i} 箱目を詰めた");\n        if (token.IsCancellationRequested) return $"{i - 1} 箱で中止";']],
    '中止した箱の数を 1 つ多く数えた': [['{i - 1} 箱で中止', '{i} 箱で中止']],
    '調べ忘れた': [['        if (token.IsCancellationRequested) return $"{i - 1} 箱で中止";\n', '']],
    '例外を投げて止めた': [['        if (token.IsCancellationRequested) return $"{i - 1} 箱で中止";', '        token.ThrowIfCancellationRequested();']],
    // 詰める前に調べないので、始める前から頼まれていても 1 箱詰め、最後の箱のあとでも中止と答える。
    '詰めたあとに調べた': [[packCheck, '        Console.WriteLine($"{i} 箱目を詰めた");\n        onPacked(i);\n        if (token.IsCancellationRequested) return $"{i} 箱で中止";']],
    '2 箱で中止と決め打ちした': [['return $"{i - 1} 箱で中止";', 'return "2 箱で中止";']],
  },
  'async-and-resources/03-async-streams-and-cancellation/ex5': {
    '後片付けを待たなかった': [['await using var upload', 'var upload'], ['    Console.WriteLine($"{name} を送る");\n', '    Console.WriteLine($"{name} を送る");\n    _ = upload.DisposeAsync();\n']],
    '後片付けを書き忘れた': [['await using var upload', 'var upload']],
    '送る前に切った': [[sendBody, '    await using (var upload = new Upload(name))\n    {\n    }\n    Console.WriteLine($"{name} を送る");\n    check();']],
    '自分でも後片付けを呼んだ': [['    Console.WriteLine($"{name} を送る");\n', '    Console.WriteLine($"{name} を送る");\n    await upload.DisposeAsync();\n']],
    // 3 つ目は check が例外を投げるので、最後に書いた後片付けまで進まない。
    'await using を使わず、最後に自分で後片付けを待った': [[sendBody, '    var upload = new Upload(name);\n    Console.WriteLine($"{name} を送る");\n    check();\n    await upload.DisposeAsync();']],
  },
};

/** 名前: 置き換えの一覧。解答と同じ出力になる、別の正しい書き方。 */
const alternatives = {
  'functional-and-linq/01-delegates-and-lambdas/ex1': { '3 回足す': [['x => x * 3', 'x => x + x + x']], '引数の型を書く': [['x => x * 3', '(int x) => 3 * x']] },
  'functional-and-linq/01-delegates-and-lambdas/ex2': { 'いったん変数に入れてから返す': [['    return x => x * factor;', '    Func<int, int> result = x => factor * x;\n    return result;']] },
  'functional-and-linq/01-delegates-and-lambdas/ex3': { '途中の値に名前を付ける': [['    return x => second(first(x));', '    return x =>\n    {\n        int middle = first(x);\n        return second(middle);\n    };']] },
  'functional-and-linq/01-delegates-and-lambdas/ex4': {
    '安いほうから調べる': [['    if (total >= 3000) return 0;\n    if (total >= 1000) return 300;\n    return 500;', '    if (total < 1000) return 500;\n    if (total < 3000) return 300;\n    return 0;']],
  },
  'functional-and-linq/01-delegates-and-lambdas/ex5': { '文を先に作ってコピーする': [['    int number = i;\n    calls.Add(() => $"{number} 番の方どうぞ");', '    string text = $"{i} 番の方どうぞ";\n    calls.Add(() => text);']] },

  'functional-and-linq/02-events/ex1': {
    'メソッドを登録する': [['door.Opened += (sender, e) => Console.WriteLine("ドアが開いた");', 'door.Opened += OnOpened;'], ['Console.WriteLine("おしまい");', 'Console.WriteLine("おしまい");\n\nvoid OnOpened(object? sender, EventArgs e) => Console.WriteLine("ドアが開いた");']],
    '波かっこのラムダ式': [['(sender, e) => Console.WriteLine("ドアが開いた");', '(sender, e) =>\n{\n    Console.WriteLine("ドアが開いた");\n};']],
  },
  'functional-and-linq/02-events/ex2': {
    '左右を入れ替えて比べる': [['Value == limit', 'limit == Value']],
    '今の値を運ぶ': [['new LimitEventArgs(limit)', 'new LimitEventArgs(Value)']],
  },
  'functional-and-linq/02-events/ex3': { '記録をいったん外して、また登録する': [['news.Published -= reader;', 'news.Published -= reader;\nnews.Published -= archive;\nnews.Published += archive;']] },
  'functional-and-linq/02-events/ex4': { '変わったときだけ中に入る': [[stockSet, '        if (count != _count)\n        {\n            int old = _count;\n            _count = count;\n            OnChanged(new StockChangedEventArgs(item, old, count));\n        }']] },
  'functional-and-linq/02-events/ex5': { '波かっこのラムダ式': [['bell.Rang += (sender, e) => Console.WriteLine("受付: 玄関へ向かう");', 'bell.Rang += (sender, e) =>\n{\n    Console.WriteLine("受付: 玄関へ向かう");\n};']] },

  'functional-and-linq/03-extension-methods/ex1': { '割り切れなくないか': [['n % 2 == 0', '!(n % 2 != 0)']], '2 で割って掛け戻す': [['n % 2 == 0', 'n / 2 * 2 == n']] },
  'functional-and-linq/03-extension-methods/ex2': { 'if で書く': [[truncateBody, 'public static string Truncate(this string s, int maxLength)\n    {\n        if (s.Length > maxLength) return s.Substring(0, maxLength) + "...";\n        return s;\n    }']] },
  'functional-and-linq/03-extension-methods/ex3': {
    '両端から近づける': [[palindromeLoop, '                int left = 0;\n                int right = s.Length - 1;\n                while (left < right)\n                {\n                    if (s[left] != s[right]) return false;\n                    left++;\n                    right--;\n                }']],
    '全部の文字を比べる': [['i < s.Length / 2', 'i < s.Length']],
  },
  'functional-and-linq/03-extension-methods/ex4': { '見つかったかを別に覚える': [[lastMatchBody, '        bool found = false;\n        T last = fallback;\n        foreach (T item in source)\n        {\n            if (match(item))\n            {\n                found = true;\n                last = item;\n            }\n        }\n        return found ? last : fallback;']] },
  'functional-and-linq/03-extension-methods/ex5': {
    '4 から数える': [['for (int i = 0; i < s.Length - 4; i++)', 'for (int i = 4; i < s.Length; i++)']],
    '* の数から残す位置を決める': [['s.Substring(s.Length - 4)', 's.Substring(stars.Length)']],
  },

  'functional-and-linq/04-iterators/ex1': { 'while で数える': [[countdownLoop, '    while (n > 0)\n    {\n        Console.WriteLine($"数える: {n}");\n        yield return n;\n        n--;\n    }']] },
  'functional-and-linq/04-iterators/ex2': { '長さで調べる': [['w != ""', 'w.Length > 0']], 'IsNullOrEmpty で調べる': [['w != ""', '!string.IsNullOrEmpty(w)']] },
  'functional-and-linq/04-iterators/ex3': { 'for の更新で 2 倍する': [[powersBody, '    for (int value = 1; ; value *= 2)\n    {\n        yield return value;\n    }']] },
  'functional-and-linq/04-iterators/ex4': {
    '足してから調べる': [[fitsBody, '        total += value;\n        if (total > limit) yield break;\n        yield return value;']],
    '残りの余裕と比べる': [['if (total + value > limit) yield break;', 'if (value > limit - total) yield break;']],
  },
  'functional-and-linq/04-iterators/ex5': { 'while で数える': [[ticketsLoop, '    int i = 1;\n    while (i <= count)\n    {\n        Console.WriteLine($"作る: {i}");\n        yield return i;\n        i++;\n    }']] },

  'functional-and-linq/05-linq-basics/ex1': { '60 未満でないもの': [['s >= 60', '!(s < 60)']], '左に 60 を書く': [['s >= 60', '60 <= s']] },
  'functional-and-linq/05-linq-basics/ex2': { '既定の比べ方で並べる': [['ThenBy(w => w, StringComparer.Ordinal)', 'ThenBy(w => w)']] },
  'functional-and-linq/05-linq-basics/ex3': { 'マイナスを付けて小さい順': [['big.OrderByDescending(o => o.Amount)', 'big.OrderBy(o => -o.Amount)']] },
  'functional-and-linq/05-linq-basics/ex4': {
    'Contains で 0 を探す': [['waits.Any(w => w == 0)', 'waits.Contains(0)']],
    '60 分以上が 1 つもないか': [['waits.All(w => w < 60)', '!waits.Any(w => w >= 60)']],
  },
  'functional-and-linq/05-linq-basics/ex5': { '多めに取ってから飛ばす': [['items.Skip((int)offset).Take(size)', 'items.Take((int)offset + size).Skip((int)offset)']] },
  'functional-and-linq/06-linq-advanced/ex1': { '先に単語を並べてからまとめる': [['words.GroupBy(w => w[0]).OrderBy(g => g.Key)', 'words.OrderBy(w => w).GroupBy(w => w[0])']] },
  'functional-and-linq/06-linq-advanced/ex2': {
    'Zip で名前の付いた組を作ってから ToDictionary する': [['var dict = ids.Zip(names).ToDictionary(p => p.First, p => p.Second);', 'var dict = ids.Zip(names, (id, name) => (Id: id, Name: name)).ToDictionary(p => p.Id, p => p.Name);']],
    '組に長い名前を付ける': [['ToDictionary(p => p.First, p => p.Second)', 'ToDictionary(pair => pair.First, pair => pair.Second)']],
  },
  'functional-and-linq/06-linq-advanced/ex3': {
    '1 人より多い': [['t.Members.Length >= 2', 't.Members.Length > 1']],
    'Count() で数える': [['t.Members.Length >= 2', 't.Members.Count() >= 2']],
  },
  'functional-and-linq/06-linq-advanced/ex4': { 'ラムダ式の引数に長い名前を付ける': [[joinExpression, 'customers.Join(\n    orders,\n    customer => customer.Id,\n    order => order.CustomerId,\n    (customer, order) => customer.Name + ": " + order.Item)']] },
  'functional-and-linq/06-linq-advanced/ex5': {
    '配列にする': [['}).ToList();', '}).ToArray();']],
    'long の変数に入れてから足す': [['        return (long)p + p / 10;', '        long price = p;\n        return price + price / 10;']],
  },

  'async-and-resources/01-dispose-and-using/ex1': {
    '変数の型を書く': [['using (var door = new Door())', 'using (Door door = new Door())']],
  },
  'async-and-resources/01-dispose-and-using/ex2': { '変数の型を書く': [['using var a = new Tray("A");', 'using Tray a = new Tray("A");'], ['using var b = new Tray("B");', 'using Tray b = new Tray("B");'], ['using var c = new Tray("C");', 'using Tray c = new Tray("C");']] },
  'async-and-resources/01-dispose-and-using/ex3': { 'まだのときだけ中に入る': [['        if (_disposed) return;\n        _disposed = true;\n        Console.WriteLine($"{_name} 切断");', '        if (!_disposed)\n        {\n            _disposed = true;\n            Console.WriteLine($"{_name} 切断");\n        }']] },
  'async-and-resources/01-dispose-and-using/ex4': {
    '+= 1 で戻す': [['_shelf.Count++;', '_shelf.Count += 1;']],
    '表示してから戻す': [['        _shelf.Count++;\n        Console.WriteLine($"{_title} を返す");', '        Console.WriteLine($"{_title} を返す");\n        _shelf.Count++;']],
    'まだのときだけ中に入る': [['        if (_disposed) return;\n        _disposed = true;\n        _shelf.Count++;\n        Console.WriteLine($"{_title} を返す");', '        if (!_disposed)\n        {\n            _disposed = true;\n            _shelf.Count++;\n            Console.WriteLine($"{_title} を返す");\n        }']],
  },
  'async-and-resources/01-dispose-and-using/ex5': { 'using 宣言で変数の型を書く': [['using var pot = new Burner("鍋");', 'using Burner pot = new Burner("鍋");'], ['using var pan = new Burner("フライパン");', 'using Burner pan = new Burner("フライパン");']] },

  'async-and-resources/02-async-await/ex1': { '先に足してから待つ': [['    await wait();\n    return a + b;', '    int sum = a + b;\n    await wait();\n    return sum;']] },
  'async-and-resources/02-async-await/ex2': { 'まとめた Task を変数に入れてから待つ': [['int[] results = await Task.WhenAll(t3, t1, t2);', 'Task<int[]> all = Task.WhenAll(t3, t1, t2);\nint[] results = await all;']] },
  'async-and-resources/02-async-await/ex3': { '表示の中で await する': [[doubleTry, '        Console.WriteLine($"{text} -> {await DoubleAsync(text)}");']] },
  'async-and-resources/02-async-await/ex4': { '表示する文を先に作る': [['    Console.WriteLine($"{tea}: お湯が沸いた");', '    string message = $"{tea}: お湯が沸いた";\n    Console.WriteLine(message);']] },
  'async-and-resources/02-async-await/ex5': {
    'await を 2 つ重ねる': [[firstReply, '    return await await Task.WhenAny(a, b);']],
    // 決まったあとで一度後回しにしても、先に終わったほうの結果を返せば合格する。
    'Task.Yield を挟む': [[firstReply, firstReplyYield]],
    '続きを後回しにする合図でも、解答のまま合格する': [laterContinuations],
    '続きを後回しにする合図で、Task.Yield を挟む': [laterContinuations, [firstReply, firstReplyYield]],
  },
  'async-and-resources/03-async-streams-and-cancellation/ex1': { '分解せずに名前で読む': [[squaresLoop, '    await foreach (var pair in SquaresAsync(count))\n    {\n        Console.WriteLine($"{pair.N} -> {pair.Square}");\n    }']] },
  'async-and-resources/03-async-streams-and-cancellation/ex2': { '1 ずつ数えて偶数だけ返す': [[evensLoop, '    for (int n = 1; n <= max; n++)\n    {\n        if (n % 2 != 0) continue;\n        await rest();\n        yield return n;\n    }']] },
  'async-and-resources/03-async-streams-and-cancellation/ex3': { '止める値以上で頼む': [['n == stop', 'n >= stop']] },
  'async-and-resources/03-async-streams-and-cancellation/ex4': { '詰めた数を変数に入れてから返す': [['        if (token.IsCancellationRequested) return $"{i - 1} 箱で中止";', '        if (token.IsCancellationRequested)\n        {\n            int packed = i - 1;\n            return $"{packed} 箱で中止";\n        }']] },
  'async-and-resources/03-async-streams-and-cancellation/ex5': { 'await using 文で書く': [[sendBody, '    await using (var upload = new Upload(name))\n    {\n        Console.WriteLine($"{name} を送る");\n        check();\n    }']] },
};

/**
 * 出力には表れない約束を、コンパイルエラーで確かめる。名前: { edits, errors, loose }
 * - edits: 解答への置き換え。確かめる行を足すか、約束を守らない書き方に替える。
 * - errors: 出るはずのエラー番号。同じ番号が何行かで出るときは、その行の数だけ書く。
 *   これ以外のエラーが出ても、足りなくても、不合格にする。
 * - loose: 約束を外す置き換え(edits のあとに当てる)。外すとコンパイルできることで、
 *   エラーが約束から来ていることと、約束を書かないと確かめる行が通ってしまうことが分かる。
 */
const noEventDoor = [['public event EventHandler? Opened;', 'public EventHandler? Opened;']];
const noEventBell = [['public event EventHandler? Rang;', 'public EventHandler? Rang;']];
const leverInsteadOfToken = [['CancellationToken token', 'CancellationTokenSource token'], ['cts.Token', 'cts'], ['early.Token', 'early'], ['calm.Token', 'calm']];
const compileErrors = {
  'functional-and-linq/02-events/ex1': {
    'event は外から直接呼べない': { edits: [['class Door', 'door.Opened?.Invoke(door, EventArgs.Empty);\n\nclass Door']], errors: 'CS0070', loose: noEventDoor },
  },
  'functional-and-linq/02-events/ex5': {
    '問題文の確かめる行 1: 外から null で上書きする': { edits: [['class Bell', 'bell.Rang = null;\n\nclass Bell']], errors: 'CS0070', loose: noEventBell },
    '問題文の確かめる行 2: 外から直接呼ぶ': { edits: [['class Bell', 'bell.Rang?.Invoke(bell, EventArgs.Empty);\n\nclass Bell']], errors: 'CS0070', loose: noEventBell },
    '= で登録すると、前の登録を消してしまう書き方になるので通らない': { edits: [['bell.Rang += (sender, e) => Console.WriteLine("記録', 'bell.Rang = (sender, e) => Console.WriteLine("記録']], errors: 'CS0070', loose: noEventBell },
  },
  'functional-and-linq/03-extension-methods/ex4': {
    'this がないと、拡張メソッドとして呼べない': { edits: [['(this IEnumerable<T> source', '(IEnumerable<T> source']], errors: ['CS1061', 'CS1061', 'CS1061', 'CS1061', 'CS1061', 'CS1061', 'CS1061'] },
    '整数の並びに、文字列の代わりの値はまぜられない': { edits: [['static class SequenceExtensions', 'Console.WriteLine(temps.LastMatch(t => t > 0, "なし"));\n\nstatic class SequenceExtensions']], errors: 'CS0411' },
  },
  'functional-and-linq/04-iterators/ex5': {
    'yield return と return 値 は、同じメソッドにまぜられない': { edits: [['        yield return i;\n    }\n', '        yield return i;\n    }\n    return new List<int>();\n']], errors: 'CS1622', loose: [['        yield return i;\n', '']] },
  },
  'async-and-resources/01-dispose-and-using/ex2': {
    'IDisposable を実装しないと、using に使えない': { edits: [['class Tray : IDisposable', 'class Tray']], errors: ['CS1674', 'CS1674', 'CS1674'] },
  },
  'async-and-resources/01-dispose-and-using/ex4': {
    '問題文の確かめ: IDisposable を消す': { edits: [['class Loan : IDisposable', 'class Loan']], errors: ['CS1674', 'CS1674', 'CS1674'] },
  },
  'async-and-resources/03-async-streams-and-cancellation/ex2': {
    'IAsyncEnumerable は、await のない foreach では回せない': { edits: [['await foreach (int value', 'foreach (int value']], errors: 'CS8414' },
    'await を含む yield return のメソッドは、IAsyncEnumerable を返す': { edits: [['async IAsyncEnumerable<int> EvensAsync', 'async IEnumerable<int> EvensAsync']], errors: ['CS1983', 'CS8415'] },
  },
  'async-and-resources/03-async-streams-and-cancellation/ex4': {
    'CancellationToken からは、中止を頼めない': { edits: [['        onPacked(i);\n', '        onPacked(i);\n        token.Cancel();\n']], errors: 'CS1061', loose: leverInsteadOfToken },
  },
  'async-and-resources/03-async-streams-and-cancellation/ex5': {
    // IAsyncDisposable を消しても、DisposeAsync があれば await using は通る。だから確かめるのは using のほう。
    '問題文の確かめ: await を外して using にする': { edits: [['await using var upload', 'using var upload']], errors: 'CS8418' },
  },
};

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

/**
 * ビルドの記録から、コンパイルエラーの番号を並べて返す。
 * 同じエラーは、ビルドの途中と最後のまとめで 2 回表示されるので、(行, 番号) ごとに 1 つにする。
 * 同じ行に同じ番号が 2 つ出ても 1 つと数える。違う行なら、その数だけ並ぶ。
 * 場所が付かないエラーも、番号だけで数える。
 */
function compileErrorCodes(log) {
  const found = new Map();
  for (const match of log.matchAll(/^(.*?)(?:\((\d+),\d+\))?: error (CS\d{4}):/gm)) {
    const [, file, line, code] = match;
    found.set(line === undefined ? `${file.trim()}:${code}` : `${line}:${code}`, code);
  }
  return [...found.values()].sort();
}

/** 一時的な場所に答案を置き、ビルドする。 */
async function buildSource(exercise, name, source) {
  const file = path.join(workspace, exercise, `${name}.cs`);
  await mkdir(path.dirname(file), { recursive: true });
  const current = await readFile(file, 'utf8').catch(() => undefined);
  if (current !== source) await writeFile(file, source, 'utf8');
  return { file, build: await dotnet(['build', file, '--nologo', '--verbosity', 'quiet']) };
}

/** 一時的な場所に答案を置き、ビルドしてから動かす。コンパイルできない答案では採点を確かめられない。 */
async function runSource(exercise, name, source) {
  const { file, build } = await buildSource(exercise, name, source);
  assert.ok(build.ok, `${exercise} ${name} をコンパイルできません。\n${build.log}`);
  const result = await dotnet(['run', '--file', file, '--no-build', '--no-launch-profile']);
  assert.equal(result.timedOut, false, '終わらない答案です。');
  return result;
}

/** MDX を読んで、木を返す。 */
async function parsePage(file) {
  const processor = createProcessor({ remarkPlugins: [remarkFrontmatter] });
  return processor.parse(await readFile(file, 'utf8'));
}

await mkdir(workspace, { recursive: true });

test('45 問すべてにファイルがあり、よくある間違いを 3 つ以上、別の正しい書き方を 1 つ以上書いてある', async () => {
  const files = (await Promise.all(sections.map(async (section) =>
    (await readdir(path.join(codeRoot, section), { recursive: true })).map((file) => `${section}/${file.split(path.sep).join('/')}`)))).flat();
  for (const extension of ['.cs', '.starter.cs', '.out']) {
    const found = files.filter((file) => /\/ex\d+\./.test(file) && file.slice(file.indexOf('.')) === extension);
    assert.deepEqual(found.sort(), exercises.map((name) => name + extension).sort());
  }
  assert.equal(exercises.length, 45);
  assert.deepEqual(Object.keys(mistakes).sort(), [...exercises].sort());
  assert.deepEqual(Object.keys(alternatives).sort(), [...exercises].sort());
  for (const name of Object.keys(compileErrors)) assert.ok(exercises.includes(name), `${name} という演習はありません。`);
  for (const name of exercises) {
    assert.ok(Object.keys(mistakes[name]).length >= 3, `${name} のよくある間違いが 3 つありません。`);
    assert.ok(Object.keys(alternatives[name]).length > 0, `${name} の別の正しい書き方が空です。`);
  }
});

test('解答の確かめる側は、書き換えない場所として示してある', async () => {
  for (const name of exercises) {
    for (const extension of ['.cs', '.starter.cs']) {
      const source = await readFile(path.join(codeRoot, name + extension), 'utf8');
      assert.match(source, /\/\/ 確かめる側\(書き換えない\)/, `${name}${extension} に「確かめる側(書き換えない)」の印がありません。`);
    }
  }
});

test('演習の id は変わらず、問題文の出力が採点と同じ', async () => {
  for (const lesson of lessons) {
    const nodes = [];
    const visit = (node) => {
      if (node.name === 'Exercise') nodes.push(node);
      for (const child of node.children ?? []) visit(child);
    };
    visit(await parsePage(path.join(docsRoot, `${lesson}.mdx`)));
    const found = new Set();
    for (const node of nodes) {
      const attributes = Object.fromEntries(node.attributes.map((item) => [item.name, item.value]));
      const number = attributes.id.match(/\d$/)?.[0];
      assert.equal(attributes.id, idPrefixes[lesson] + number);
      assert.equal(attributes.starter, `${lesson}/ex${number}.starter.cs`);
      assert.equal(attributes.solution, `${lesson}/ex${number}.cs`);
      const output = node.children.filter((child) => child.type === 'code' && child.lang === 'text').at(-1)?.value;
      const expected = await readFile(path.join(codeRoot, lesson, `ex${number}.out`), 'utf8');
      assert.equal(normalizeOutput(output ?? ''), normalizeOutput(expected), `${attributes.id} の「期待される出力」が .out と違います。`);
      const hints = attributes.hints.data.estree.body[0].expression.elements;
      assert.ok(hints.length >= 2, `${attributes.id} のヒントが足りません。`);
      for (const hint of hints) {
        assert.equal(typeof hint.value, 'string', `${attributes.id} のヒントは文字列で書いてください。`);
        assert.ok(!hint.value.includes('`'), `${attributes.id} のヒントに \` があります。ヒントは文字のまま出ます。`);
      }
      // ヒントに解答の文(; で終わる行)をそのまま書くと、考える前に答えが見えてしまう。
      const solution = await readFile(path.join(codeRoot, lesson, `ex${number}.cs`), 'utf8');
      const starter = await readFile(path.join(codeRoot, lesson, `ex${number}.starter.cs`), 'utf8');
      const written = solution.split('\n').map((line) => line.trim()).filter((line) => line.length >= 12 && line.endsWith(';') && !starter.includes(line));
      for (const hint of hints) {
        for (const line of written) assert.ok(!hint.value.includes(line), `${attributes.id} のヒントに、解答の行「${line}」がそのまま入っています。`);
      }
      found.add(number);
    }
    assert.deepEqual([...found].sort(), ['1', '2', '3', '4', '5'], `${lesson} の演習は 5 問です。`);
    assert.equal(nodes.length, 5, lesson);
  }
});

test('図の線は、すぐ下の段にある枠だけを結ぶ', async () => {
  // ConceptDiagram は隣り合う段の線しか描かない。それ以外の線は、エラーも出ずに消える。
  let checked = 0;
  for (const section of sections) {
    const pages = (await readdir(path.join(docsRoot, section))).filter((file) => file.endsWith('.mdx'));
    for (const page of pages) {
      const pageFile = path.join(docsRoot, section, page);
      const imports = new Map();
      const references = [];
      const visit = (node) => {
        if (node.type === 'mdxjsEsm') {
          for (const statement of node.data.estree.body) {
            if (statement.type !== 'ImportDeclaration') continue;
            for (const item of statement.specifiers) {
              if (item.type === 'ImportSpecifier') imports.set(item.local.name, { name: item.imported.name, source: statement.source.value });
            }
          }
        }
        if (node.name === 'ConceptDiagram') {
          references.push(node.attributes.find((item) => item.name === 'diagram').value.data.estree.body[0].expression);
        }
        for (const child of node.children ?? []) visit(child);
      };
      visit(await parsePage(pageFile));
      for (const expression of references) {
        assert.equal(expression.type, 'MemberExpression', `${section}/${page}: diagram は「図の一覧.名前」で渡してください。`);
        const label = `${section}/${page} ${expression.object.name}.${expression.property.name}`;
        const found = imports.get(expression.object.name);
        assert.ok(found, `${label} の import がありません。`);
        const file = path.resolve(path.dirname(pageFile), found.source.replace(/(?:\.ts)?$/, '.ts'));
        const diagram = (await import(pathToFileURL(file).href))[found.name]?.[expression.property.name];
        assert.ok(diagram, `${label} の図がありません。`);
        const rowOf = new Map(diagram.rows.flatMap((row, index) => row.map(({ id }) => [id, index])));
        assert.equal(rowOf.size, diagram.rows.flat().length, `${label} の枠の id が重なっています。`);
        for (const [from, to] of diagram.edges ?? []) {
          assert.ok(rowOf.has(from), `${label} に「${from}」の枠がありません。`);
          assert.ok(rowOf.has(to), `${label} に「${to}」の枠がありません。`);
          assert.equal(rowOf.get(to), rowOf.get(from) + 1, `${label} の線 ${from} → ${to} は、すぐ下の段へ向かっていないので描かれません。`);
        }
        checked += 1;
      }
    }
  }
  assert.ok(checked > 0, '図を 1 つも調べていません。');
});

// 答案ごとに別のファイルへ書くので、同時に動かしても混ざらない。
describe('関数型と LINQ・非同期とリソースの演習を動かして採点する', { concurrency }, () => {
  for (const exercise of exercises) {
    const read = (extension) => readFile(path.join(codeRoot, exercise + extension), 'utf8');

    test(`${short(exercise)}: 初期コードは動くが不合格`, async () => {
      const [starter, expected] = await Promise.all([read('.starter.cs'), read('.out')]);
      assert.match(starter, /\/\/ TODO(?: \d)?: /, '書く場所を // TODO: で示してください。');
      const result = await runSource(exercise, 'starter', starter);
      assert.ok(result.ok, result.log);
      assert.equal(gradeOutput(expected, result.stdout).correct, false, '何も書かずに合格します。');
    });

    for (const [index, [name, edits]] of Object.entries({ 解答: undefined, ...alternatives[exercise] }).entries()) {
      test(`${short(exercise)}: 合格する — ${name}`, async () => {
        const [solution, expected] = await Promise.all([read('.cs'), read('.out')]);
        assert.doesNotMatch(solution, /TODO/);
        const result = await runSource(exercise, `accepted-${index}`, edits ? rewriteAnswer(solution, edits) : solution);
        assert.ok(result.ok, result.log);
        assert.deepEqual(gradeOutput(expected, result.stdout).diff, []);
      });
    }

    for (const [index, [name, edits]] of Object.entries(mistakes[exercise]).entries()) {
      test(`${short(exercise)}: 不合格になる — ${name}`, async () => {
        const [solution, expected] = await Promise.all([read('.cs'), read('.out')]);
        const result = await runSource(exercise, `mistake-${index}`, rewriteAnswer(solution, edits));
        // 途中で止まった答案は、画面でも合格にならない。
        assert.equal(result.ok && gradeOutput(expected, result.stdout).correct, false,
          'この間違いでも合格します。違いが出力に表れる入力を選んでください。');
        if (!result.ok) assert.match(result.log, /Unhandled exception/, result.log);
      });
    }
  }
});

test('コンパイルエラーの読み取り: 同じ行の同じエラーは 1 つにまとめ、ほかのエラーは別に数える', () => {
  const file = String.raw`C:\work\compile-0.cs`;
  const log = [
    `${file}(5,15): error CS0070: イベントは += または -= の左辺にのみ使用できます。 [compile-0.csproj]`,
    `${file}(10,8): error CS1674: IDisposable に変換できる必要があります。 [compile-0.csproj]`,
    `${file}(10,8): error CS1674: IDisposable に変換できる必要があります。 [compile-0.csproj]`,
    `${file}(12,1): error CS8803: Top-level statements must precede namespace and type declarations. [compile-0.csproj]`,
    `${file}(12,9): warning CS4014: この呼び出しを待たないため、現在のメソッドの実行は続行します。 [compile-0.csproj]`,
    `CSC : error CS5001: Program does not contain a static 'Main' method [compile-0.csproj]`,
  ].join('\r\n');
  assert.deepEqual(compileErrorCodes(log), ['CS0070', 'CS1674', 'CS5001', 'CS8803']);
  assert.notDeepEqual(compileErrorCodes(log), ['CS0070', 'CS1674'], '余分なエラーを見落としています。');
});

describe('出力に表れない約束を、コンパイルエラーで確かめる', { concurrency }, () => {
  for (const [exercise, probes] of Object.entries(compileErrors)) {
    const read = () => readFile(path.join(codeRoot, `${exercise}.cs`), 'utf8');
    for (const [index, [name, { edits, errors, loose }]] of Object.entries(probes).entries()) {
      test(`${short(exercise)}: コンパイルできない — ${name}`, async () => {
        const { build } = await buildSource(exercise, `compile-${index}`, rewriteAnswer(await read(), edits));
        assert.equal(build.ok, false, 'コンパイルできてしまいます。約束がコードに表れていません。');
        // ほかのエラー(足した行の書き間違いなど)が混ざっても、数が足りなくても、ここで止まる。
        assert.deepEqual(compileErrorCodes(build.log), [errors].flat().sort(), `出たエラーが、確かめたいエラーと違います。\n${build.log}`);
      });
      if (!loose) continue;
      test(`${short(exercise)}: 約束を外すとコンパイルできる — ${name}`, async () => {
        const { build } = await buildSource(exercise, `loose-${index}`, rewriteAnswer(rewrite(await read(), edits), loose));
        assert.ok(build.ok, `約束を外してもコンパイルできません。エラーが約束から来ていない恐れがあります。\n${build.log}`);
      });
    }
  }
});
