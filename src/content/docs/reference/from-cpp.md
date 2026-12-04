---
title: C++ 経験者向け早見表
description: C++ の書き方から C# の書き方を探し、値と参照、メモリ管理、ジェネリック、後片付けの違いを確かめます。
tldr:
  - '🎯 C++ の知識から C# の書き方を探せる!'
  - '💡 代入で何がコピーされるか確かめる'
  - '⚠️ ファイルの後片付けには `using` を使う'
prev: false
next: false
sidebar:
  order: 8
references:
  - title: 'Microsoft Learn: C# 型システム'
    url: https://learn.microsoft.com/ja-jp/dotnet/csharp/fundamentals/types/
  - title: 'Microsoft Learn: C++ テンプレートと C# ジェネリックの違い'
    url: https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/generics/differences-between-cpp-templates-and-csharp-generics
  - title: 'Microsoft Learn: using ステートメント'
    url: https://learn.microsoft.com/ja-jp/dotnet/csharp/language-reference/statements/using
  - title: 'Microsoft Learn: 安全でないコードとポインター型'
    url: https://learn.microsoft.com/ja-jp/dotnet/csharp/language-reference/unsafe-code
---

C++ で使っている書き方から、同じ目的の C# を探す表です。
対象は C# 14 / .NET 10 です。
コードは形を見比べるための断片で、`scores` は整数の一覧です。
定義や前後の処理は「学ぶページ」で確認できます。

## 値・文字列・条件

| やりたいこと | C++ | C# | 学ぶページ |
| --- | --- | --- | --- |
| 画面に表示する | `std::cout << 27 << '\n';` | `Console.WriteLine(27);` | [はじめてのプログラム](/csharp-learn-ja/get-started/03-hello-world/) |
| 整数を持つ | `int count = 12;` | `int count = 12;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| 右辺から型を決める | `auto count = 12;` | `var count = 12;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| コンパイル時に決まる整数を固定する | `constexpr int limit = 24;` | `const int limit = 24;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| 文字列を持つ | `std::string name = "shore";` | `string name = "shore";` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 文字列の長さを調べる | `name.size()` | `name.Length` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 位置 1 から 2 文字取り出す | `name.substr(1, 2)` | `name.Substring(1, 2)` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 文字列の内容を比べる | `name == "shore"` | `name == "shore"` | [等値性と演算子の定義](/csharp-learn-ja/types/07-equality-and-operators/) |
| 整数を文字列にする | `std::to_string(count)` | `count.ToString()` | [型変換](/csharp-learn-ja/get-started/07-type-conversion/) |
| 整数を小数の型に変える | `static_cast<double>(count)` | `(double)count` | [型変換](/csharp-learn-ja/get-started/07-type-conversion/) |
| 条件に合うときだけ処理する | `if (count != 0) { count--; }` | `if (count != 0) { count--; }` | [条件分岐 if](/csharp-learn-ja/control-flow/01-if/) |
| 回数を決めて繰り返す | `for (int i = 0; i < 4; ++i) { }` | `for (int i = 0; i < 4; i++) { }` | [繰り返し](/csharp-learn-ja/control-flow/03-loops/) |
| 整数がない状態を表す | `std::optional<int> count = std::nullopt;` | `int? count = null;` | [null の扱い](/csharp-learn-ja/types/03-nullable/) |

## 配列・入れ物・関数

| やりたいこと | C++ | C# | 学ぶページ |
| --- | --- | --- | --- |
| 整数の配列を作る | `int scores[] = {12, 27};` | `int[] scores = [12, 27];` | [配列](/csharp-learn-ja/control-flow/04-arrays/) |
| 配列の要素数を調べる | `std::size(scores)` | `scores.Length` | [配列](/csharp-learn-ja/control-flow/04-arrays/) |
| 全要素を順に使う | `for (int score : scores) { }` | `foreach (int score in scores) { }` | [配列](/csharp-learn-ja/control-flow/04-arrays/) |
| 増減できる整数の一覧を作る | `std::vector<int> scores;` | `List<int> scores = [];` | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| リストに追加する | `scores.push_back(27);` | `scores.Add(27);` | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| リストの要素数を調べる | `scores.size()` | `scores.Count` | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| 名前から値を引く入れ物を作る | `std::unordered_map<std::string, int> prices;` | `Dictionary<string, int> prices = new();` | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| 重複なしで値を持つ | `std::unordered_set<int> used;` | `HashSet<int> used = [];` | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| 値を返す処理を定義する | `int twice(int x) { return x * 2; }` | `int Twice(int x) => x * 2;` | [メソッド](/csharp-learn-ja/control-flow/06-methods/) |
| 処理を変数に入れる | `auto twice = [](int x) { return x * 2; };` | `Func<int, int> twice = x => x * 2;` | [デリゲートとラムダ式](/csharp-learn-ja/functional-and-linq/01-delegates-and-lambdas/) |
| 呼び出し元の変数を書き換える | `void add(int& x) { ++x; }` | `void Add(ref int x) { x++; }` | [値型と参照型](/csharp-learn-ja/types/01-value-and-reference/) |
| 複数の値を分けて受け取る | `auto [x, y] = point;` | `var (x, y) = point;` | [タプルと分解](/csharp-learn-ja/types/04-tuples/) |

## 型・名前・後片付け

| やりたいこと | C++ | C# | 学ぶページ |
| --- | --- | --- | --- |
| 座標を値としてまとめる | `struct Point { int x; int y; };` | `struct Point { public int X; public int Y; }` | [値型と参照型](/csharp-learn-ja/types/01-value-and-reference/) |
| 選択肢に名前を付ける | `enum class Direction { North, South };` | `enum Direction { North, South }` | [列挙型](/csharp-learn-ja/types/02-enums/) |
| クラスを継承する | `class Lamp : public Device { };` | `class Lamp : Device { }` | [継承](/csharp-learn-ja/oop/05-inheritance/) |
| 継承した処理を置き換える | `int read() override { return 27; }` | `public override int Read() => 27;` | [多態性と抽象クラス](/csharp-learn-ja/oop/06-polymorphism/) |
| 入れる型を後から決める | `template<class T> class Box { };` | `class Box<T> { }` | [ジェネリック](/csharp-learn-ja/oop/08-generics/) |
| 型の名前をまとめる | `namespace seaside { }` | `namespace Seaside { }` | [名前空間と複数ファイル](/csharp-learn-ja/oop/09-namespaces/) |
| 型の長い名前を省略する | `using namespace seaside;` | `using Seaside;` | [名前空間と複数ファイル](/csharp-learn-ja/oop/09-namespaces/) |
| 引数の問題を知らせる | `throw std::invalid_argument("count");` | `throw new ArgumentException("count");` | [例外処理](/csharp-learn-ja/control-flow/07-exceptions/) |
| 読み終えたファイルを閉じる | `std::ifstream input("tide.txt");` | `using var input = File.OpenText("tide.txt");` | [リソースの破棄](/csharp-learn-ja/async-and-resources/01-dispose-and-using/) |

## つまずきやすい違い

### 使わなくなったオブジェクトのメモリは自動で回収されます

C# の普通のクラスは、誰からも使われなくなると GC がメモリを回収します。
GC は後片付け係ですが、回収の時刻をプログラム側で決める使い方には向きません。[リソースの破棄](/csharp-learn-ja/async-and-resources/01-dispose-and-using/)

### class と struct はコピーの意味が違います

C# の `class` の代入は同じオブジェクトを指す情報をコピーし、`struct` の代入は中身をコピーします。
`struct` にクラス型のフィールドがあれば、そのフィールドが指す先は共有します。[値型と参照型](/csharp-learn-ja/types/01-value-and-reference/)

### ポインターの利用には unsafe の指定が必要です

C# 14 のポインター宣言や操作は `unsafe` を付けた範囲で行い、ビルド設定も必要です。
普通の引数渡しには `ref` が使えます。[値型と参照型](/csharp-learn-ja/types/01-value-and-reference/)

第1期では `unsafe` 自体を扱っていません。設定と制約は公式資料で確認できます。[Microsoft Learn の unsafe の説明](https://learn.microsoft.com/ja-jp/dotnet/csharp/language-reference/unsafe-code)

### ヘッダーファイルを用意せず型を分けて書けます

同じプロジェクト内の `.cs` ファイルは、まとめてコンパイルされます。
`using Seaside;` は名前を省略する指定で、`#include` のようにファイルを読み込みません。[名前空間と複数ファイル](/csharp-learn-ja/oop/09-namespaces/)

### ジェネリックの中身は宣言時に検査されます

C# の `Box<T>` の処理は、`T` に約束した条件の範囲で書きます。
C++ テンプレートのような、整数値を渡す引数や特定の型向けの特殊化はありません。[ジェネリック](/csharp-learn-ja/oop/08-generics/)

### ファイルを閉じる時刻は using で決めます

C++ の RAII は、変数の寿命に後片付けを結び付ける考え方です。
C# では `using` で範囲を決め、その範囲を出ると `IDisposable.Dispose()` を呼びます。[リソースの破棄](/csharp-learn-ja/async-and-resources/01-dispose-and-using/)

### 数値をそのまま if の条件にできません

C# の `if` の条件は `bool` です。
整数が 0 以外かを調べるなら、`if (count != 0)` と書きます。[条件分岐 if](/csharp-learn-ja/control-flow/01-if/)

### 配列は代入すると同じ入れ物を共有します

`int[] copy = scores;` と書いても、新しい配列は作られません。
別の配列が必要なら `scores.ToArray()` のように要素をコピーします。[LINQ の基本](/csharp-learn-ja/functional-and-linq/05-linq-basics/)

### string は書き換えた文字列を新しく作ります

C# の `string` は、`name[0] = 'S';` のように 1 文字を書き換えられません。
`Replace` などで得た新しい文字列を変数に代入します。[文字列](/csharp-learn-ja/get-started/05-strings/)

### 文字列の長さは同じ単位とは限りません

`std::string::size()` は `char` の個数、C# の `Length` は UTF-16 の 16 ビット単位の個数です。
表の ASCII の例は同じ長さですが、絵文字などでは見た目の文字数とずれます。[文字列](/csharp-learn-ja/get-started/05-strings/)
