---
title: Java 経験者向け早見表
description: Java で使っている書き方を C# の書き方に結び付け、プロパティ・値のコピー・例外・データ処理の違いを調べます。
tldr:
  - '🎯 Java の知識から C# の書き方を探せる!'
  - '💡 表の「学ぶページ」で使い方を確かめる'
  - '⚠️ `==` と値のコピーの意味を確認する'
prev: false
next: false
sidebar:
  order: 7
references:
  - title: 'Microsoft Learn: Java 開発者向けのヒント'
    url: https://learn.microsoft.com/ja-jp/dotnet/csharp/tour-of-csharp/tips-for-java-developers
  - title: 'Microsoft Learn: C# 型システム'
    url: https://learn.microsoft.com/ja-jp/dotnet/csharp/fundamentals/types/
  - title: 'Microsoft Learn: プロパティ'
    url: https://learn.microsoft.com/ja-jp/dotnet/csharp/programming-guide/classes-and-structs/properties
  - title: 'Microsoft Learn: ランタイム環境におけるジェネリック'
    url: https://learn.microsoft.com/ja-jp/dotnet/csharp/programming-guide/generics/generics-in-the-run-time
  - title: 'Microsoft Learn: using ステートメント'
    url: https://learn.microsoft.com/ja-jp/dotnet/csharp/language-reference/statements/using
---

Java の書き方から、同じ目的で使う C# の書き方を探せます。
表のコードは形を見比べるための断片です。
`scores` は整数の一覧、`name` は文字列として読みます。
必要な定義や使い方は、各行の「学ぶページ」で確かめられます。

## 値・文字列・条件

| やりたいこと | Java | C# | 学ぶページ |
| --- | --- | --- | --- |
| 画面に表示する | `System.out.println(27);` | `Console.WriteLine(27);` | [はじめてのプログラム](/csharp-learn-ja/get-started/03-hello-world/) |
| 文字列を持つ | `String name = "浜辺";` | `string name = "浜辺";` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| 右辺から型を決める | `var count = 12;` | `var count = 12;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| コンパイル時に決まる整数を固定する | `final int limit = 24;` | `const int limit = 24;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| 文字列の長さを調べる | `name.length()` | `name.Length` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 文字列が含まれるか調べる | `name.contains("浜")` | `name.Contains("浜")` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 先頭から 2 文字取り出す | `name.substring(0, 2)` | `name.Substring(0, 2)` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 文字列に値を埋め込む | `"合計 " + count` | `$"合計 {count}"` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 文字列の内容を比べる | `name.equals("浜辺")` | `name == "浜辺"` | [等値性と演算子の定義](/csharp-learn-ja/types/07-equality-and-operators/) |
| 文字列を整数にする | `Integer.parseInt("27")` | `int.Parse("27")` | [型変換](/csharp-learn-ja/get-started/07-type-conversion/) |
| 整数がない状態を表す | `Integer count = null;` | `int? count = null;` | [null の扱い](/csharp-learn-ja/types/03-nullable/) |
| null のときに代わりを使う | `name == null ? "未入力" : name` | `name ?? "未入力"` | [null の扱い](/csharp-learn-ja/types/03-nullable/) |
| 条件に合うときだけ処理する | `if (count > 0) { count--; }` | `if (count > 0) { count--; }` | [条件分岐 if](/csharp-learn-ja/control-flow/01-if/) |
| 型を調べて変数に受け取る | `value instanceof String text` | `value is string text` | [パターンマッチング](/csharp-learn-ja/types/06-pattern-matching/) |

## 一覧とデータ処理

| やりたいこと | Java | C# | 学ぶページ |
| --- | --- | --- | --- |
| 整数の配列を作る | `int[] scores = { 12, 27 };` | `int[] scores = [12, 27];` | [配列](/csharp-learn-ja/control-flow/04-arrays/) |
| 配列の要素数を調べる | `scores.length` | `scores.Length` | [配列](/csharp-learn-ja/control-flow/04-arrays/) |
| 全要素を順に使う | `for (int score : scores) { }` | `foreach (int score in scores) { }` | [配列](/csharp-learn-ja/control-flow/04-arrays/) |
| 増減できる整数の一覧を作る | `var scores = new ArrayList<Integer>();` | `var scores = new List<int>();` | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| リストに追加する | `scores.add(27);` | `scores.Add(27);` | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| リストの要素数を調べる | `scores.size()` | `scores.Count` | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| 名前から値を引く入れ物を作る | `var prices = new HashMap<String, Integer>();` | `var prices = new Dictionary<string, int>();` | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| 条件に合う値を集める | `scores.stream().filter(x -> x >= 20).toList()` | `scores.Where(x => x >= 20).ToList()` | [LINQ の基本](/csharp-learn-ja/functional-and-linq/05-linq-basics/) |
| 各要素から新しい値を作る | `scores.stream().map(x -> x * 2).toList()` | `scores.Select(x => x * 2).ToList()` | [LINQ の基本](/csharp-learn-ja/functional-and-linq/05-linq-basics/) |
| 小さい順に並べた一覧を作る | `scores.stream().sorted().toList()` | `scores.OrderBy(x => x).ToList()` | [LINQ の基本](/csharp-learn-ja/functional-and-linq/05-linq-basics/) |

## 型・メソッド・後片付け

| やりたいこと | Java | C# | 学ぶページ |
| --- | --- | --- | --- |
| 値を返す処理を定義する | `int twice(int x) { return x * 2; }` | `int Twice(int x) => x * 2;` | [メソッド](/csharp-learn-ja/control-flow/06-methods/) |
| 決めた窓口から値を読み書きする | `item.getPrice()` / `item.setPrice(27)` | `item.Price` / `item.Price = 27` | [プロパティ](/csharp-learn-ja/oop/03-properties/) |
| クラスを継承する | `class Lamp extends Device { }` | `class Lamp : Device { }` | [継承](/csharp-learn-ja/oop/05-inheritance/) |
| 決められた機能を備える | `class Lamp implements Switchable { }` | `class Lamp : ISwitchable { }` | [インターフェース](/csharp-learn-ja/oop/07-interfaces/) |
| 入れる型を後から決める | `class Box<T> { }` | `class Box<T> { }` | [ジェネリック](/csharp-learn-ja/oop/08-generics/) |
| 型の名前をまとめる | `package seaside;` | `namespace Seaside;` | [名前空間と複数ファイル](/csharp-learn-ja/oop/09-namespaces/) |
| 型の長い名前を省略する | `import java.util.ArrayList;` | `using System.Collections.Generic;` | [名前空間と複数ファイル](/csharp-learn-ja/oop/09-namespaces/) |
| 引数に問題があると知らせる | `throw new IllegalArgumentException("個数");` | `throw new ArgumentException("個数");` | [例外処理](/csharp-learn-ja/control-flow/07-exceptions/) |
| 使い終えた入れ物を閉じる | `try (var input = new StringReader("波")) { }` | `using var input = new StringReader("波");` | [リソースの破棄](/csharp-learn-ja/async-and-resources/01-dispose-and-using/) |
| 値をまとめて比較できる型を作る | `record Point(int x, int y) { }` | `record Point(int X, int Y);` | [レコード](/csharp-learn-ja/types/05-records/) |

## つまずきやすい違い

### プロパティは読み書きの窓口です

`item.Price` の裏では、値の検査や計算もできます。
`public int Price { get; set; }` のように窓口を宣言します。[プロパティ](/csharp-learn-ja/oop/03-properties/)

### struct は代入で中身がコピーされます

Java のクラスと同じ感覚で `struct` を代入すると、別の値ができます。
`class` の変数を代入すると、同じオブジェクトを指す情報がコピーされます。[値型と参照型](/csharp-learn-ja/types/01-value-and-reference/)

### var でも型は途中で変わりません

両言語の `var count = 12;` は、右辺から整数型を決めます。
C# で後から `count = "十二";` と書くとエラーになります。[変数と型](/csharp-learn-ja/get-started/04-variables-and-types/)

### 例外の処理を宣言で強制しません

Java は一部の例外を捕まえるか `throws` で宣言するよう求めます。
C# では、回復できる場所に `try` / `catch` を置きます。[例外処理](/csharp-learn-ja/control-flow/07-exceptions/)

### 入れ物の型情報は実行中も残ります

Java の型消去は、コンパイル後に多くの型引数の区別を取り除く仕組みです。
C# の `List<int>` と `List<string>` は、実行中にも異なる型として区別できます。[ジェネリック](/csharp-learn-ja/oop/08-generics/)

### LINQ は処理を組み立ててから値を取り出します

Java の Stream は結果を取り出す操作に 1 回だけ使います。
C# のリストに対する `Where` や `Select` は、取り出すたびに処理が動きます。
その時点の結果を保存するなら、`ToList()` を使います。[LINQ を使いこなす](/csharp-learn-ja/functional-and-linq/06-linq-advanced/)

### using 宣言は囲んでいる範囲の終わりで閉じます

Java の try-with-resources のように、途中で例外が出ても後片付けします。
`using var input = ...;` は、その宣言を含むブロックの終わりで `Dispose()` を呼びます。[リソースの破棄](/csharp-learn-ja/async-and-resources/01-dispose-and-using/)

### final と const の使える範囲は違います

表の `const` は、コンパイル時に値が決まる定数の例です。
実行時に決めたフィールドを後から差し替えさせない用途では `readonly` を使います。[静的メンバー](/csharp-learn-ja/oop/04-static/)

### 文字列の == は内容を比べます

Java の文字列で使う `equals` と、C# の文字列の `==` は、どちらも内容の比較に使えます。
C# の普通のクラスでは、`==` の既定の動作は同じオブジェクトかの比較です。[等値性と演算子の定義](/csharp-learn-ja/types/07-equality-and-operators/)
