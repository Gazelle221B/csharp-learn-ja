---
title: Python 経験者向け早見表
description: Python の書き方から C# の型、文字列、リスト、関数、非同期処理を引き、違いと学ぶページを調べます。
tldr:
  - '🎯 Python の知識から C# の書き方を探せる!'
  - '💡 表の「学ぶページ」で使い方を確かめよう!'
  - '⚠️ 整数の割り算と null の違いに注意!'
prev: false
next: false
sidebar:
  order: 5
references:
  - title: 'Microsoft Learn — Python 開発者向けの C# 学習ガイド'
    url: https://learn.microsoft.com/en-us/dotnet/csharp/tour-of-csharp/tips-for-python-developers
  - title: 'Microsoft Learn — 算術演算子'
    url: https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/arithmetic-operators
  - title: 'Microsoft Learn — 組み込みの参照型と文字列'
    url: https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/reference-types
  - title: 'Microsoft Learn — LINQ クエリの概要'
    url: https://learn.microsoft.com/en-us/dotnet/csharp/linq/get-started/introduction-to-linq-queries
---

知っている Python の書き方を左側で探してください。C# 14 / .NET 10 を前提に、短い書き方と、このサイトで学べる場所を並べました。
表のコードは書き方を比べる断片です。`text` は文字列、`items` は整数のリスト、`count` は整数として読みます。

## 値と文字列

| やりたいこと | Python | C# | 学ぶページ |
| --- | --- | --- | --- |
| 表示する | `print("港")` | `Console.WriteLine("港");` | [はじめてのプログラム](/csharp-learn-ja/get-started/03-hello-world/) |
| 整数を入れる | `count = 8` | `int count = 8;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| 値から型を決める | `count = 8` | `var count = 8;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| 真偽を入れる | `ready = True` | `bool ready = true;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| 小数の割り算 | `7 / 4` | `7.0 / 4` | [演算子](/csharp-learn-ja/get-started/06-operators/) |
| ゼロ方向に整数へ丸めて割る | `int(7 / 4)` | `7 / 4` | [演算子](/csharp-learn-ja/get-started/06-operators/) |
| 正数の割った余り | `7 % 4` | `7 % 4` | [演算子](/csharp-learn-ja/get-started/06-operators/) |
| 文字を埋め込む | `f"残り{count}席"` | `$"残り{count}席"` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 長さを調べる | `len(text)` | `text.Length` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 前後の空白を除く | `text.strip()` | `text.Trim()` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 文字で区切る | `text.split("/")` | `text.Split('/');` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 含まれるか調べる | `"駅" in text` | `text.Contains("駅")` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 整数へ読み替える | `int("48")` | `int.Parse("48")` | [型変換](/csharp-learn-ja/get-started/07-type-conversion/) |
| 値なしを表す | `name = None` | `string? name = null;` | [null の扱い](/csharp-learn-ja/types/03-nullable/) |
| 値なしのとき補う | `name if name is not None else "未記入"` | `name ?? "未記入"` | [null の扱い](/csharp-learn-ja/types/03-nullable/) |

## 分岐と繰り返し

| やりたいこと | Python | C# | 学ぶページ |
| --- | --- | --- | --- |
| 条件で分ける | `if count > 3: print(count)` | `if (count > 3) { Console.WriteLine(count); }` | [条件分岐 if](/csharp-learn-ja/control-flow/01-if/) |
| 条件で値を選ぶ | `"多い" if count > 3 else "少ない"` | `count > 3 ? "多い" : "少ない"` | [条件分岐 if](/csharp-learn-ja/control-flow/01-if/) |
| 両方の条件を確かめる | `count > 0 and count < 9` | `count > 0 && count < 9` | [演算子](/csharp-learn-ja/get-started/06-operators/) |
| 順に取り出す | `for item in items: print(item)` | `foreach (int item in items) { Console.WriteLine(item); }` | [配列](/csharp-learn-ja/control-flow/04-arrays/) |
| 回数を決めて繰り返す | `for i in range(4): print(i)` | `for (int i = 0; i < 4; i++) { Console.WriteLine(i); }` | [繰り返し](/csharp-learn-ja/control-flow/03-loops/) |
| 条件が続く間繰り返す | `while count > 0: count -= 1` | `while (count > 0) { count--; }` | [繰り返し](/csharp-learn-ja/control-flow/03-loops/) |
| 失敗を知らせる | `raise ValueError("範囲外")` | `throw new ArgumentException("範囲外");` | [例外処理](/csharp-learn-ja/control-flow/07-exceptions/) |

## 入れ物と処理

| やりたいこと | Python | C# | 学ぶページ |
| --- | --- | --- | --- |
| 伸縮する整数リスト | `items = [3, 8]` | `List<int> items = [3, 8];` | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| 最後に追加する | `items.append(11)` | `items.Add(11);` | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| 要素数を数える | `len(items)` | `items.Count` | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| 最後の要素 | `items[-1]` | `items[^1]` | [配列](/csharp-learn-ja/control-flow/04-arrays/) |
| 配列の先頭から切り出す | `numbers[:3]` | `numbers[..3]`（`numbers` は `int[]`） | [配列](/csharp-learn-ja/control-flow/04-arrays/) |
| キーから取り出す | `prices["便せん"]` | `prices["便せん"]`（`Dictionary<string, int>`） | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| 条件で選んでリスト化 | `[n for n in items if n >= 8]` | `items.Where(n => n >= 8).ToList()` | [LINQ の基本](/csharp-learn-ja/functional-and-linq/05-linq-basics/) |
| 全要素を変えてリスト化 | `[n * 3 for n in items]` | `items.Select(n => n * 3).ToList()` | [LINQ の基本](/csharp-learn-ja/functional-and-linq/05-linq-basics/) |
| 合計する | `sum(items)` | `items.Sum()` | [LINQ の基本](/csharp-learn-ja/functional-and-linq/05-linq-basics/) |
| 短い関数を作る | `lambda n: n + 4` | `Func<int, int> add = n => n + 4;` | [デリゲートとラムダ式](/csharp-learn-ja/functional-and-linq/01-delegates-and-lambdas/) |
| 複数の値をまとめる | `size = (6, 9)` | `var size = (Width: 6, Height: 9);` | [タプルと分解](/csharp-learn-ja/types/04-tuples/) |
| 処理の完了を待つ | `await load()` | `await LoadAsync();` | [非同期処理 async/await](/csharp-learn-ja/async-and-resources/02-async-await/) |
| 使い終わりに閉じる | `with open("memo.txt") as f:` | `using var reader = File.OpenText("memo.txt");` | [リソースの破棄](/csharp-learn-ja/async-and-resources/01-dispose-and-using/) |

## つまずきやすい違い

### 変数の型は、途中で変わりません

`var count = 8;` でも、C# は最初の値から `int` と決めます。あとで `count = "八";` とすると、実行前の確認でエラーになります。[変数と型](/csharp-learn-ja/get-started/04-variables-and-types/)

### 処理のまとまりは波かっこで囲みます

C# の `if` やループでは、`{ }` が処理の範囲を決めます。字下げもそろえると、その範囲を目で追えます。[条件分岐 if](/csharp-learn-ja/control-flow/01-if/)

### 整数同士の割り算は、小数部分を捨てます

C# の `-7 / 4` は `-1`、Python の `-7 // 4` は `-2` です。C# で小数まで求めるときは、片方を `double` にして `-7.0 / 4` と書きます。[演算子](/csharp-learn-ja/get-started/06-operators/)

### null を入れられる型を意識します

`int?` は整数か `null` を入れられる型です。`string?` は文字列がない可能性を知らせる印で、`string` に対する警告も実行時の安全を保証する仕組みではありません。[null の扱い](/csharp-learn-ja/types/03-nullable/)

### 文字列を直すと、新しい文字列ができます

Python と同じく、C# の文字列も作成後に中身を変更できません。`text.Replace("西", "東")` の結果を使うには、`text = text.Replace("西", "東");` と受け取ります。[文字列](/csharp-learn-ja/get-started/05-strings/)

### 配列の切り出しは、長さを先に確かめます

Python の `numbers[:3]` は、要素が 2 個ならその 2 個を取り出します。C# の `numbers[..3]` は、その配列に要素が 3 個以上ないと例外になります。[配列](/csharp-learn-ja/control-flow/04-arrays/)

### LINQ は、取り出すときに処理する場合があります

`Where` や `Select` だけでは、通常は結果がまだ保存されていません。リスト内包表記のようにその場の結果を持ちたいときは、末尾に `ToList()` を付けます。[LINQ を使いこなす](/csharp-learn-ja/functional-and-linq/06-linq-advanced/)

### 条件には true か false を渡します

Python の `if items:` に相当する確認は、C# では `if (items.Count > 0)` のように書きます。空かどうか、ゼロかどうかを式で明示します。[条件分岐 if](/csharp-learn-ja/control-flow/01-if/)
