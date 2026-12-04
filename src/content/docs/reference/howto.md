---
title: 逆引き
description: 文字列、数値、一覧、ファイル、日付、例外、非同期処理でやりたいことから、短いC#の書き方と学ぶページを探せます。
tldr:
  - '🎯 やりたいことから書き方を探せる!'
  - '💡 表の右端から詳しい説明へ進もう'
  - '⚠️ 短い例の変数は自分の値に置き換えよう'
references:
  - title: 'Microsoft Learn の文字列と文字列リテラル'
    url: https://learn.microsoft.com/ja-jp/dotnet/csharp/programming-guide/strings/
  - title: 'Microsoft Learn の標準クエリ演算子の概要'
    url: https://learn.microsoft.com/ja-jp/dotnet/csharp/linq/standard-query-operators/
  - title: 'Microsoft Learn の File クラス'
    url: https://learn.microsoft.com/ja-jp/dotnet/api/system.io.file?view=net-10.0
  - title: 'Microsoft Learn の DateTime 構造体'
    url: https://learn.microsoft.com/ja-jp/dotnet/api/system.datetime?view=net-10.0
  - title: 'Microsoft Learn の例外処理ステートメント'
    url: https://learn.microsoft.com/ja-jp/dotnet/csharp/language-reference/statements/exception-handling-statements
  - title: 'Microsoft Learn の非同期プログラミング'
    url: https://learn.microsoft.com/ja-jp/dotnet/csharp/asynchronous-programming/
prev: false
next: false
sidebar:
  order: 4
---

やりたいことを見つけたら、中央の書き方を手元のコードに当てはめます。
右端のリンクで、仕組みや注意点を学べます。
表のコードは必要な部分だけを抜き出したものです。

`text` は文字列、`n` は整数、`numbers` は整数の一覧とします。
`price` は `decimal`、`name` は名前を入れた文字列です。
通常のコンソールプロジェクトのように、`System`、`System.IO`、`System.Linq`、`System.Collections.Generic`、`System.Threading`、`System.Threading.Tasks` を使える前提です。

## 入出力と文字列

| やりたいこと | 書き方 | 学ぶページ |
| --- | --- | --- |
| 文字を表示したい | `Console.WriteLine("受付を始めます");` | [はじめてのプログラム](/csharp-learn-ja/get-started/03-hello-world/) |
| 入力を1行読みたい | `string text = Console.ReadLine() ?? "";` | [はじめてのプログラム](/csharp-learn-ja/get-started/03-hello-world/)・[null の扱い](/csharp-learn-ja/types/03-nullable/) |
| 文字列に名前を埋めたい | `string message = $"{name}さんの席です";` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 前後の空白を取りたい | `string cleaned = text.Trim();` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 指定した文字を含むか調べたい | `bool found = text.Contains("予約");` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 文字の一部を置き換えたい | `string changed = text.Replace("仮", "確定");` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 区切り文字で分けたい | `string[] parts = text.Split(';');` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 先頭から3文字分を取りたい | `string head = text[..3];` | [配列と範囲](/csharp-learn-ja/control-flow/04-arrays/)・[文字列](/csharp-learn-ja/get-started/05-strings/) |
| 大文字にそろえたい | `string upper = text.ToUpperInvariant();` | [文字列のメソッド](/csharp-learn-ja/get-started/05-strings/) |
| 空文字か未入力か調べたい | `bool empty = string.IsNullOrEmpty(text);` | [null の扱い](/csharp-learn-ja/types/03-nullable/) |

`text[..3]` は、長さが3以上の文字列に使います。
絵文字などは複数の `char` でできているため、見た目の1文字と切り出す単位が一致しない場合があります。

## 数値と変換

| やりたいこと | 書き方 | 学ぶページ |
| --- | --- | --- |
| 入力が整数か確かめたい | `bool ok = int.TryParse(text, out int count);` | [型変換](/csharp-learn-ja/get-started/07-type-conversion/) |
| 整数同士の割り算で小数まで求めたい | `double share = (double)n / 4;` | [演算子](/csharp-learn-ja/get-started/06-operators/)・[型変換](/csharp-learn-ja/get-started/07-type-conversion/) |
| 割った余りを求めたい | `int remainder = n % 4;` | [演算子](/csharp-learn-ja/get-started/06-operators/) |
| 偶数か調べたい | `bool even = n % 2 == 0;` | [演算子](/csharp-learn-ja/get-started/06-operators/) |
| 金額を10進の小数で扱いたい | `decimal total = 240m * 1.08m;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| 小数点以下2桁で表示したい | `Console.WriteLine($"{price:F2}");` | [文字列の書式](/csharp-learn-ja/get-started/05-strings/) |
| 整数の桁あふれを検出したい | `int next = checked(n + 1);` | [型変換](/csharp-learn-ja/get-started/07-type-conversion/) |
| 負の数を正の大きさにしたい | `double size = Math.Abs(-3.5);` | [静的メンバー](/csharp-learn-ja/oop/04-static/) |

`TryParse` が `true` を返したときに、読み取れた `count` を使います。
`F2` で表示する小数点の記号は、実行環境の言語設定に従います。

## 分岐と繰り返し

| やりたいこと | 書き方 | 学ぶページ |
| --- | --- | --- |
| 条件によって表示を変えたい | `Console.WriteLine(n > 0 ? "残席あり" : "満席");` | [条件分岐 if](/csharp-learn-ja/control-flow/01-if/) |
| 値ごとに結果を選びたい | `string label = n switch { 0 => "未着", 1 => "到着", _ => "確認" };` | [switch 文と switch 式](/csharp-learn-ja/control-flow/02-switch/) |
| 決まった回数だけ繰り返したい | `for (int i = 0; i < 3; i++) { Console.WriteLine(i); }` | [繰り返し](/csharp-learn-ja/control-flow/03-loops/) |
| 一覧を1件ずつ読みたい | `foreach (int value in numbers) { Console.WriteLine(value); }` | [配列](/csharp-learn-ja/control-flow/04-arrays/) |
| 条件を満たしたら繰り返しを終えたい | `if (n == 0) { break; }` | [繰り返し](/csharp-learn-ja/control-flow/03-loops/) |

`break` の行は、`for` や `while` などの繰り返しの中に置きます。

## 配列と一覧

| やりたいこと | 書き方 | 学ぶページ |
| --- | --- | --- |
| 整数の配列を作りたい | `int[] numbers = [6, 2, 9];` | [配列](/csharp-learn-ja/control-flow/04-arrays/) |
| 最後の要素を取りたい | `int last = numbers[^1];` | [配列](/csharp-learn-ja/control-flow/04-arrays/) |
| 配列の件数を知りたい | `int count = numbers.Length;` | [配列](/csharp-learn-ja/control-flow/04-arrays/) |
| 後から増やせる一覧を作りたい | `List<string> names = ["青木", "森"];` | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| 一覧に追加したい | `names.Add("原");` | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| 一覧から値を取り除きたい | `bool removed = names.Remove("森");` | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| 名前から数値を引きたい | `bool found = seats.TryGetValue("窓側", out int count);` | [辞書](/csharp-learn-ja/control-flow/05-collections/) |
| 同じ値を一度だけ入れたい | `HashSet<string> tags = ["朝", "朝", "夜"];` | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |

最後の要素を取る前に、一覧が空でないことを確かめます。
辞書の例では、`seats` を `Dictionary<string, int>` とします。

## 一覧の絞り込みと集計

LINQ は、一覧から必要なものを選び、並べたり合計したりする道具です。
ここでは `numbers` に少なくとも1つの整数が入っているとします。

| やりたいこと | 書き方 | 学ぶページ |
| --- | --- | --- |
| 5以上の値を選びたい | `var selected = numbers.Where(x => x >= 5);` | [LINQ の基本](/csharp-learn-ja/functional-and-linq/05-linq-basics/) |
| 各値を2倍にしたい | `var doubled = numbers.Select(x => x * 2);` | [LINQ の基本](/csharp-learn-ja/functional-and-linq/05-linq-basics/) |
| 小さい順に並べたい | `var sorted = numbers.OrderBy(x => x);` | [LINQ の基本](/csharp-learn-ja/functional-and-linq/05-linq-basics/) |
| 合計を求めたい | `int total = numbers.Sum();` | [LINQ の基本](/csharp-learn-ja/functional-and-linq/05-linq-basics/) |
| 条件に合うものがあるか知りたい | `bool found = numbers.Any(x => x < 0);` | [LINQ の基本](/csharp-learn-ja/functional-and-linq/05-linq-basics/) |
| 重複を除いて配列にしたい | `int[] unique = numbers.Distinct().ToArray();` | [LINQ の基本](/csharp-learn-ja/functional-and-linq/05-linq-basics/) |
| 先頭の3件だけ欲しい | `var first = numbers.Take(3);` | [LINQ の基本](/csharp-learn-ja/functional-and-linq/05-linq-basics/) |
| 偶数と奇数に分けたい | `var groups = numbers.GroupBy(x => x % 2 == 0);` | [LINQ を使いこなす](/csharp-learn-ja/functional-and-linq/06-linq-advanced/) |

## ファイル

ファイル名は実行した場所を基準にします。
ブラウザの実行環境にあるファイルと、端末に保存したファイルは別々に管理されます。

| やりたいこと | 書き方 | 学ぶページ |
| --- | --- | --- |
| テキストを行ごとに読みたい | `string[] lines = File.ReadAllLines("visitors.txt");` | [第6週 ファイルの読み書き](/csharp-learn-ja/course/week6/) |
| 文字列をファイルに保存したい | `File.WriteAllText("result.txt", "準備完了");` | [第6週 ファイルの読み書き](/csharp-learn-ja/course/week6/) |
| ファイルがあるか調べたい | `bool exists = File.Exists("visitors.txt");` | [第6週 ファイルの読み書き](/csharp-learn-ja/course/week6/) |
| 書き終えたら必ず閉じたい | `using var writer = new StreamWriter("result.txt");` | [リソースの破棄](/csharp-learn-ja/async-and-resources/01-dispose-and-using/)・[第6週](/csharp-learn-ja/course/week6/) |

`WriteAllText` と、この例の `StreamWriter` は、同名のファイルの中身を上書きします。
`using var` は、宣言を含む `{}` の終わりなどでファイルを閉じます。

## 日付と時間

`DateTime` は日付と時刻を入れる型です。
このサイトには日付操作の専用授業がないため、右端から呼び出し方の基礎を確認できます。
日付の機能そのものは、ページ末尾の Microsoft Learn の `DateTime` を参照してください。

| やりたいこと | 書き方 | 学ぶページ |
| --- | --- | --- |
| 日付を指定して作りたい | `var day = new DateTime(2026, 6, 15);` | [基礎となるコンストラクター](/csharp-learn-ja/oop/02-constructors/) |
| 翌日の日付を求めたい | `DateTime tomorrow = day.AddDays(1);` | [基礎となるメソッド](/csharp-learn-ja/control-flow/06-methods/) |
| 2つの日付の間の日数を知りたい | `double days = (end - start).TotalDays;` | [基礎となる演算子](/csharp-learn-ja/get-started/06-operators/)・[プロパティ](/csharp-learn-ja/oop/03-properties/) |
| 年月日の順に表示したい | `Console.WriteLine($"{day:yyyy-MM-dd}");` | [基礎となる文字列の書式](/csharp-learn-ja/get-started/05-strings/) |

日付の例では `day`、`start`、`end` を `DateTime` とします。
`AddDays` の結果は新しい値です。元の `day` の中身は、そのままです。
日数の差は、同じ時刻の基準で作った値同士を比べます。

## 値がない場合と例外

| やりたいこと | 書き方 | 学ぶページ |
| --- | --- | --- |
| 値がないときの代わりを決めたい | `string display = optionalName ?? "未登録";` | [null の扱い](/csharp-learn-ja/types/03-nullable/) |
| 値があるときだけ長さを取りたい | `int? length = optionalName?.Length;` | [null の扱い](/csharp-learn-ja/types/03-nullable/) |
| 不正な値を受け付けずに止めたい | `if (n < 0) { throw new ArgumentOutOfRangeException(nameof(n)); }` | [例外処理](/csharp-learn-ja/control-flow/07-exceptions/) |
| 整数に直せないときの処理を書きたい | `try { n = int.Parse(text); } catch (FormatException) { Console.WriteLine("整数を入力してください"); }` | [例外処理](/csharp-learn-ja/control-flow/07-exceptions/) |
| 捕まえた例外を呼び出し元に伝えたい | `throw;` | [例外処理](/csharp-learn-ja/control-flow/07-exceptions/) |

`optionalName` は `string?` とします。
`throw;` は `catch` の中に置きます。入力の失敗が予想できる場面では、数値の表にある `TryParse` も使えます。

## 非同期処理と後片付け

非同期処理は、作業の完了を待つ間、呼び出し元に順番を返せる書き方です。
`await` の例は、トップレベルのコードか `async` の付いたメソッド内に置きます。

| やりたいこと | 書き方 | 学ぶページ |
| --- | --- | --- |
| 少し時間を置いてから続けたい | `await Task.Delay(50);` | [非同期処理 async/await](/csharp-learn-ja/async-and-resources/02-async-await/) |
| 複数の作業がすべて終わるまで待ちたい | `await Task.WhenAll(firstTask, secondTask);` | [非同期処理 async/await](/csharp-learn-ja/async-and-resources/02-async-await/) |
| 完了した作業から結果を受け取りたい | `Task finished = await Task.WhenAny(firstTask, secondTask); await finished;` | [非同期処理 async/await](/csharp-learn-ja/async-and-resources/02-async-await/) |
| キャンセルの合図を出したい | `using var stop = new CancellationTokenSource(); stop.Cancel();` | [非同期ストリームとキャンセル](/csharp-learn-ja/async-and-resources/03-async-streams-and-cancellation/) |
| 取り消せる待ち時間にしたい | `await Task.Delay(50, token);` | [非同期ストリームとキャンセル](/csharp-learn-ja/async-and-resources/03-async-streams-and-cancellation/) |

`firstTask` と `secondTask` は開始済みの作業を表す `Task`、`token` はキャンセルの合図を受け取る `CancellationToken` です。
作業側に `stop.Token` を渡しておくと、`Cancel()` の合図を受け取れます。
`WhenAny` から戻った後も、残りの作業は続きます。
