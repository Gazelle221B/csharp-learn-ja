---
title: JavaScript / TypeScript 経験者向け早見表
description: JavaScript・TypeScript の書き方から C# を引き、比較、数値、null、クラス、非同期処理の違いを調べます。
tldr:
  - '🎯 JavaScript の知識から C# を調べられる!'
  - '💡 型と入れ物に合った書き方を表で探そう!'
  - '⚠️ `==` や整数の割り算の動きに注意!'
prev: false
next: false
sidebar:
  order: 6
references:
  - title: 'Microsoft Learn — JavaScript・TypeScript 開発者向けの C# 学習ガイド'
    url: https://learn.microsoft.com/en-us/dotnet/csharp/tour-of-csharp/tips-for-javascript-developers
  - title: 'Microsoft Learn — 等値演算子'
    url: https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/equality-operators
  - title: 'Microsoft Learn — async と await による非同期プログラミング'
    url: https://learn.microsoft.com/en-us/dotnet/csharp/asynchronous-programming/
  - title: 'Microsoft Learn — Task.WhenAll'
    url: https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.task.whenall?view=net-10.0
  - title: 'Microsoft Learn — 名前空間による型の整理'
    url: https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/namespaces/overview
---

左側の JavaScript / TypeScript から、C# 14 / .NET 10 の書き方を探せます。型を書く例では、左側を TypeScript で示します。
表のコードは書き方を比べる断片です。`text` は文字列、`items` は整数の配列またはリスト、`count` は整数として読みます。

## 値と文字列

| やりたいこと | JavaScript / TypeScript | C# | 学ぶページ |
| --- | --- | --- | --- |
| 表示する | `console.log("桟橋");` | `Console.WriteLine("桟橋");` | [はじめてのプログラム](/csharp-learn-ja/get-started/03-hello-world/) |
| 整数を入れる | `let count: number = 9;` | `int count = 9;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| 値から型を決める | `let count = 9;` | `var count = 9;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| 定数を置く | `const limit = 24;` | `const int limit = 24;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| 真偽を入れる | `let ready = false;` | `bool ready = false;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| 小数の割り算 | `9 / 4` | `9.0 / 4` | [演算子](/csharp-learn-ja/get-started/06-operators/) |
| 整数部分を得る | `Math.trunc(9 / 4)` | `9 / 4` | [演算子](/csharp-learn-ja/get-started/06-operators/) |
| 数値同士を比較する | `count === 9` | `count == 9` | [等値性と演算子の定義](/csharp-learn-ja/types/07-equality-and-operators/) |
| 文字を埋め込む | `` `あと${count}枚` `` | `$"あと{count}枚"` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 長さを調べる | `text.length` | `text.Length` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 前後の空白を除く | `text.trim()` | `text.Trim()` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 含まれるか調べる | `text.includes("橋")` | `text.Contains("橋")` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 文字で区切る | `text.split("/")` | `text.Split('/')` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 値なしを表す | `let name: string \| null = null;` | `string? name = null;` | [null の扱い](/csharp-learn-ja/types/03-nullable/) |
| 値なしのとき補う | `name ?? "未記入"` | `name ?? "未記入"` | [null の扱い](/csharp-learn-ja/types/03-nullable/) |
| null なら呼び出さない | `name?.trim()` | `name?.Trim()` | [null の扱い](/csharp-learn-ja/types/03-nullable/) |

## 分岐と入れ物

| やりたいこと | JavaScript / TypeScript | C# | 学ぶページ |
| --- | --- | --- | --- |
| 条件で分ける | `if (count > 4) { count--; }` | `if (count > 4) { count--; }` | [条件分岐 if](/csharp-learn-ja/control-flow/01-if/) |
| 条件で値を選ぶ | `count > 4 ? "多い" : "少ない"` | `count > 4 ? "多い" : "少ない"` | [条件分岐 if](/csharp-learn-ja/control-flow/01-if/) |
| 回数を決めて繰り返す | `for (let i = 0; i < 3; i++) {}` | `for (int i = 0; i < 3; i++) {}` | [繰り返し](/csharp-learn-ja/control-flow/03-loops/) |
| 順に取り出す | `for (const item of items) {}` | `foreach (int item in items) {}` | [配列](/csharp-learn-ja/control-flow/04-arrays/) |
| 配列を作る | `const values = [4, 9];`（長さは変えられる） | `int[] values = [4, 9];`（長さは固定） | [配列](/csharp-learn-ja/control-flow/04-arrays/) |
| 伸縮するリスト | `let items = [4, 9];` | `List<int> items = [4, 9];` | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| 最後に追加する | `items.push(13);` | `items.Add(13);`（`List<int>`） | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| 要素数を調べる | `items.length` | `items.Count`（`List<int>`） | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| キーから取り出す | `prices.get("封筒")` | `prices["封筒"]`（キーがある場合） | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| 条件で選んで配列化 | `items.filter(n => n >= 9)` | `items.Where(n => n >= 9).ToArray()` | [LINQ の基本](/csharp-learn-ja/functional-and-linq/05-linq-basics/) |
| 全要素を変えて配列化 | `items.map(n => n * 4)` | `items.Select(n => n * 4).ToArray()` | [LINQ の基本](/csharp-learn-ja/functional-and-linq/05-linq-basics/) |
| 条件に合うものがあるか | `items.some(n => n > 12)` | `items.Any(n => n > 12)` | [LINQ の基本](/csharp-learn-ja/functional-and-linq/05-linq-basics/) |

## 関数とクラス、待つ処理

| やりたいこと | JavaScript / TypeScript | C# | 学ぶページ |
| --- | --- | --- | --- |
| 値を返す関数 | `function Twice(n: number) { return n * 2; }` | `int Twice(int n) => n * 2;` | [メソッド](/csharp-learn-ja/control-flow/06-methods/) |
| 関数を値として持つ | `const add = (n: number) => n + 6;` | `Func<int, int> add = n => n + 6;` | [デリゲートとラムダ式](/csharp-learn-ja/functional-and-linq/01-delegates-and-lambdas/) |
| クラスを作る | `class Ticket { count = 0; }` | `class Ticket { public int Count { get; set; } }` | [カプセル化とプロパティ](/csharp-learn-ja/oop/03-properties/) |
| オブジェクトを作る | `new Ticket()` | `new Ticket()` | [クラスとオブジェクト](/csharp-learn-ja/oop/01-classes/) |
| 失敗を知らせる | `throw new Error("満席");` | `throw new InvalidOperationException("満席");` | [例外処理](/csharp-learn-ja/control-flow/07-exceptions/) |
| 終了を待つ | `await load();` | `await LoadAsync();` | [非同期処理 async/await](/csharp-learn-ja/async-and-resources/02-async-await/) |
| 複数の終了を待つ | `await Promise.all(jobs);` | `await Task.WhenAll(jobs);` | [非同期処理 async/await](/csharp-learn-ja/async-and-resources/02-async-await/) |
| 別の場所の型を短く書く | `import { Ticket } from "./ticket.js";` | `using Port.Booking;`（型の所属先を指定） | [名前空間と複数ファイル](/csharp-learn-ja/oop/09-namespaces/) |

## つまずきやすい違い

### == は、値の型ごとに動きが決まります

C# に `===` はなく、`"9" == 9` は実行前の確認でエラーになります。文字列同士の `==` は内容を比べ、通常のクラス同士では同じオブジェクトかを比べます。[等値性と演算子の定義](/csharp-learn-ja/types/07-equality-and-operators/)

### 値がない場合は null を使います

C# には JavaScript の `undefined` に相当する値がありません。辞書にキーがない場合は `TryGetValue` で確認でき、`prices["封筒"]` で存在しないキーを読むと例外になります。[コレクション](/csharp-learn-ja/control-flow/05-collections/)

### 数値の種類を選びます

整数には `int`、小数には `double`、十進数の金額計算には `decimal` などを使います。`9 / 4` が `2` になるので、小数まで求めるときは `9.0 / 4` と書きます。[変数と型](/csharp-learn-ja/get-started/04-variables-and-types/)、[演算子](/csharp-learn-ja/get-started/06-operators/)

### async の結果は、Task で受け取ります

C# で完了と結果を受け取る代表的な型は `Task<T>` です。JavaScript の `Promise` と同じように、`await` で結果を受け取れます。[非同期処理 async/await](/csharp-learn-ja/async-and-resources/02-async-await/)

### 複数の作業を待つときは、失敗が届く時点が違います

`Promise.all` は 1 件が失敗するとすぐに失敗を返します。`await Task.WhenAll` では、渡したすべての作業が終わってから失敗が伝わります。[非同期処理 async/await](/csharp-learn-ja/async-and-resources/02-async-await/)

### クラスは、宣言された形で使います

C# の通常のクラスには、使うフィールドやプロパティを先に宣言します。TypeScript の `interface` のように形が似ているだけでは足りず、C# のインターフェースは `class Ticket : IPrintable` のように対応を明示します。[クラスとオブジェクト](/csharp-learn-ja/oop/01-classes/)、[インターフェース](/csharp-learn-ja/oop/07-interfaces/)

### 名前空間は、型の名前を整理します

`using Port.Booking;` は、その所属の型を短い名前で使う指定です。別ファイルを読み込んで実行する JS の `import` と用途が異なり、C# のファイルはプロジェクトにまとめてビルドします。[名前空間と複数ファイル](/csharp-learn-ja/oop/09-namespaces/)

### var と const の範囲を確かめます

C# の `var` は最初の値から固定の型を決めます。`const` に置けるのは実行前に決まる値で、配列や `new Ticket()` のようなオブジェクトは置けません。[変数と型](/csharp-learn-ja/get-started/04-variables-and-types/)

### LINQ の結果を使う時点を意識します

配列の `filter`・`map` に対応させて結果を保存するなら、`Where`・`Select` の末尾に `ToArray()` を付けます。これらの LINQ の処理は、通常は要素を取り出すときに動きます。[LINQ を使いこなす](/csharp-learn-ja/functional-and-linq/06-linq-advanced/)
