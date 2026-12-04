---
title: C# のバージョンと新機能
description: C# 1.0 から 14 までの主な書き方と .NET の対応を、短い例と学ぶページから調べます。
tldr:
  - '🎯 書き方が加わった版を調べられる!'
  - '💡 C# 14 と .NET 10 がこのサイトの基準'
  - '⚠️ C# の番号と .NET の番号は別です'
prev: false
next: false
sidebar:
  order: 2
references:
  - title: 'Microsoft Learn: C# の歴史'
    url: https://learn.microsoft.com/ja-jp/dotnet/csharp/whats-new/csharp-version-history
  - title: 'Microsoft Learn: C# 言語のバージョン管理'
    url: https://learn.microsoft.com/ja-jp/dotnet/csharp/language-reference/language-versioning
  - title: 'Microsoft Learn: .NET Framework のバージョンおよび依存関係'
    url: https://learn.microsoft.com/ja-jp/dotnet/framework/install/versions-and-dependencies
  - title: 'Microsoft Learn: C# 12 の新機能'
    url: https://learn.microsoft.com/ja-jp/dotnet/csharp/whats-new/csharp-12
  - title: 'Microsoft Learn: C# 13 の新機能'
    url: https://learn.microsoft.com/ja-jp/dotnet/csharp/whats-new/csharp-13
  - title: 'Microsoft Learn: C# 14 の新機能'
    url: https://learn.microsoft.com/ja-jp/dotnet/csharp/whats-new/csharp-14
---

見かけた書き方が、いつから使えるかを調べるページです。
表のコードは書き方の断片です。変数や型の定義は、使う場所に合わせて補ってください。
「基礎」と添えた学ぶページでは、その機能を読むための土台を学べます。機能そのものの詳しい条件は、ページ末尾の公式資料で確かめられます。

## C# と .NET の対応

C# はコードを書く言葉、.NET はコードを動かす仕組みと道具の集まりです。
このサイトでは C# 14 / .NET 10 を使います。準備は[開発環境を用意する](/csharp-learn-ja/get-started/02-setup/)で確認できます。

| C# | 公開年 | 同時期の主な .NET | 学ぶページ |
| --- | --- | --- | --- |
| 1.0 | 2002 | .NET Framework 1.0 | [C# と .NET](/csharp-learn-ja/get-started/01-what-is-csharp/) |
| 2.0 | 2005 | .NET Framework 2.0 | [ジェネリック](/csharp-learn-ja/oop/08-generics/) |
| 3.0 | 2007 | .NET Framework 3.5 | [LINQ の基本](/csharp-learn-ja/functional-and-linq/05-linq-basics/) |
| 4.0 | 2010 | .NET Framework 4 | [メソッド](/csharp-learn-ja/control-flow/06-methods/) |
| 5.0 | 2012 | .NET Framework 4.5 | [非同期処理](/csharp-learn-ja/async-and-resources/02-async-await/) |
| 6.0 | 2015 | .NET Framework 4.6 | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| 7.0 | 2017 | .NET Framework 4.7 / .NET Core 1.x | [タプルと分解](/csharp-learn-ja/types/04-tuples/) |
| 7.1 | 2017 | .NET Framework 4.7.1 / .NET Core 2.0 | [非同期処理](/csharp-learn-ja/async-and-resources/02-async-await/) |
| 7.2 | 2017 | .NET Framework 4.7.1 / .NET Core 2.0 | [値型と参照型](/csharp-learn-ja/types/01-value-and-reference/) |
| 7.3 | 2018 | .NET Framework 4.7.2 / .NET Core 2.1 | [ジェネリック](/csharp-learn-ja/oop/08-generics/) |
| 8.0 | 2019 | .NET Core 3.x | [null の扱い](/csharp-learn-ja/types/03-nullable/) |
| 9.0 | 2020 | .NET 5 | [レコード](/csharp-learn-ja/types/05-records/) |
| 10 | 2021 | .NET 6 | [名前空間と複数ファイル](/csharp-learn-ja/oop/09-namespaces/) |
| 11 | 2022 | .NET 7 | [パターンマッチング](/csharp-learn-ja/types/06-pattern-matching/) |
| 12 | 2023 | .NET 8 | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| 13 | 2024 | .NET 9 | [メソッド](/csharp-learn-ja/control-flow/06-methods/) |
| 14 | 2025 | .NET 10 | [拡張メソッド](/csharp-learn-ja/functional-and-linq/03-extension-methods/) |

古い版の欄は、公開当時の組み合わせを示しています。
現在の SDK が自動で選ぶ版は、.NET Framework と .NET Core 2.x では C# 7.3、.NET Core 3.x では C# 8.0 です。
.NET 5〜10 では、上表の C# 9〜14 がそれぞれ既定です。
使う .NET に対応する版より新しい C# を指定する構成は、Microsoft のサポート対象外です。

## C# 1.0

| 主な機能 | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| クラス | データと処理をひとまとめにする設計図です。 | `class Ticket { }` | [クラス](/csharp-learn-ja/oop/01-classes/) |
| インターフェース | 型が備える操作の約束を書きます。 | `interface IOpenable { void Open(); }` | [インターフェース](/csharp-learn-ja/oop/07-interfaces/) |
| デリゲート | 呼び出す処理を変数に入れるための型です。 | `delegate int Measure(string text);` | [デリゲート](/csharp-learn-ja/functional-and-linq/01-delegates-and-lambdas/) |

## C# 2.0

| 主な機能 | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| ジェネリック | 入れる値の型を後から選べる入れ物を作れます。 | `List<int> scores = new List<int>();` | [ジェネリック](/csharp-learn-ja/oop/08-generics/) |
| null 許容値型 | 数値などにも「値がない」を入れられます。 | `int? floor = null;` | [null の扱い](/csharp-learn-ja/types/03-nullable/) |
| イテレーター | 値を一つずつ渡す処理を書けます。 | `yield return 12;` | [イテレーター](/csharp-learn-ja/functional-and-linq/04-iterators/) |

## C# 3.0

| 主な機能 | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| `var` | 右側の値から変数の型を決めます。 | `var label = "北口";` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| ラムダ式 | 短い処理をその場で書いて渡せます。 | `Func<int, int> triple = n => n * 3;` | [ラムダ式](/csharp-learn-ja/functional-and-linq/01-delegates-and-lambdas/) |
| 拡張メソッド | 既存の型に続けて呼べる処理を足せます。 | `static bool IsOdd(this int n) { return n % 2 != 0; }` | [拡張メソッド](/csharp-learn-ja/functional-and-linq/03-extension-methods/) |
| クエリ式 | 並んだデータから欲しい値を選ぶ書き方です。 | `from n in scores where n >= 60 select n` | [LINQ を使いこなす](/csharp-learn-ja/functional-and-linq/06-linq-advanced/) |
| 自動実装プロパティ | 値を保存する部分を自動で用意します。 | `public string Label { get; set; }` | [プロパティ](/csharp-learn-ja/oop/03-properties/) |

## C# 4.0

| 主な機能 | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| `dynamic` | 呼べる処理かどうかの確認を実行時まで遅らせます。 | `dynamic item = "南口";` | [基礎・変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| 省略可能な引数 | 渡さない場合に使う値を決められます。 | `void Ring(int times = 2) { }` | [メソッド](/csharp-learn-ja/control-flow/06-methods/) |
| 名前付き引数 | 引数の名前を指定して値を渡せます。 | `Ring(times: 3);` | [メソッド](/csharp-learn-ja/control-flow/06-methods/) |

## C# 5.0

| 主な機能 | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| `async` | 待ち時間を含む処理に印を付けます。 | `async Task Pause() { await Task.Delay(20); }` | [非同期処理](/csharp-learn-ja/async-and-resources/02-async-await/) |
| `await` | 結果が届くまで、呼び出し元に操作を返せます。 | `await Task.Delay(20);` | [非同期処理](/csharp-learn-ja/async-and-resources/02-async-await/) |
| 呼び出し元情報 | 呼んだメソッド名などを自動で受け取れます。 | `void Trace([System.Runtime.CompilerServices.CallerMemberName] string caller = "") { }` | [基礎・メソッド](/csharp-learn-ja/control-flow/06-methods/) |

`async` と `await` は、一つの非同期処理の仕組みを、宣言側と使用側に分けて載せています。

## C# 6.0

| 主な機能 | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| 文字列補間 | 文の途中に値を埋め込めます。 | `$"残り {count} 枚"` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| null 条件アクセス | 値がある場合だけ、その先を読みます。 | `label?.Length` | [null の扱い](/csharp-learn-ja/types/03-nullable/) |
| `nameof` | 変数や型などの名前を文字列にできます。 | `nameof(count)` | [基礎・変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| 例外フィルター | エラーを受け止める条件を追加できます。 | `catch (Exception e) when (retry)` | [例外処理](/csharp-learn-ja/control-flow/07-exceptions/) |

## C# 7.0

| 主な機能 | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| タプルと分解 | 複数の値をまとめ、別々の変数に戻せます。 | `var (row, column) = (2, 5);` | [タプルと分解](/csharp-learn-ja/types/04-tuples/) |
| `out` 変数の宣言 | 結果を受け取る変数を呼び出しの中で作れます。 | `int.TryParse("64", out int count);` | [型変換](/csharp-learn-ja/get-started/07-type-conversion/) |
| ローカル関数 | メソッドの中に、そこで使う処理を置けます。 | `int Twice(int n) { return n * 2; }` | [メソッド](/csharp-learn-ja/control-flow/06-methods/) |
| 型パターン | 型の確認と、その型の変数への取り出しをまとめます。 | `if (item is string text) { }` | [パターンマッチング](/csharp-learn-ja/types/06-pattern-matching/) |

## C# 7.1

| 主な機能 | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| 非同期の `Main` | プログラムの入口で待てます。 | `static async Task Main() { await Task.Delay(20); }` | [非同期処理](/csharp-learn-ja/async-and-resources/02-async-await/) |
| `default` リテラル | 型を繰り返さずに、その型の初期値を書けます。 | `int count = default;` | [値型と参照型](/csharp-learn-ja/types/01-value-and-reference/) |
| タプルの要素名の推定 | 入れた変数の名前を、要素名に引き継げます。 | `var place = (row, column);` | [タプルと分解](/csharp-learn-ja/types/04-tuples/) |

## C# 7.2

| 主な機能 | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| `in` 引数 | コピーを抑え、呼び出し先からの書き換えを防ぎます。 | `void Inspect(in Point point) { }` | [値型と参照型](/csharp-learn-ja/types/01-value-and-reference/) |
| `readonly struct` | 作った後に自分の中身を変えない構造体です。 | `readonly struct Point { }` | [値型と参照型](/csharp-learn-ja/types/01-value-and-reference/) |
| `private protected` | 同じアセンブリ（ふつうは 1 つのプロジェクトから作られるまとまり）の中の、派生クラスにだけ公開します。 | `private protected int count;` | [基礎・継承](/csharp-learn-ja/oop/05-inheritance/) |

## C# 7.3

| 主な機能 | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| タプルの等値比較 | 対応する要素を `==` でまとめて比べられます。 | `(2, 5) == (2, 5)` | [タプルと分解](/csharp-learn-ja/types/04-tuples/) |
| `Enum` 制約 | 型を後から選ぶとき、列挙型だけを受け付けられます。 | `class Codes<T> where T : struct, Enum { }` | [基礎・ジェネリック](/csharp-learn-ja/oop/08-generics/) |
| `ref` の再代入 | 変数が指している保存場所を変えられます。 | `slot = ref other;` | [基礎・値型と参照型](/csharp-learn-ja/types/01-value-and-reference/) |

## C# 8.0

| 主な機能 | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| switch 式 | 条件ごとに返す値を並べて選べます。 | `count switch { 0 => "なし", _ => "あり" }` | [switch 文と switch 式](/csharp-learn-ja/control-flow/02-switch/) |
| null 許容参照型 | 値がない可能性を型に書き、警告で確認できます。 | `string? label = null;` | [null の扱い](/csharp-learn-ja/types/03-nullable/) |
| using 宣言 | 今のブロックを出るとき、自動で片付けます。 | `using var reader = new StringReader("北口");` | [リソースの破棄](/csharp-learn-ja/async-and-resources/01-dispose-and-using/) |
| 非同期ストリーム | 次の値が届くのを待ちながら取り出せます。 | `await foreach (var item in ReadItems()) { }` | [非同期ストリーム](/csharp-learn-ja/async-and-resources/03-async-streams-and-cancellation/) |
| 添字と範囲 | 後ろから数える位置や、一部分を指定できます。 | `label[1..^1]` | [配列](/csharp-learn-ja/control-flow/04-arrays/) |

## C# 9.0

| 主な機能 | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| レコード | 中身を比べるデータの型を短く書けます。 | `record Stop(string Name);` | [レコード](/csharp-learn-ja/types/05-records/) |
| `init` | 作るときだけ設定できる値を用意します。 | `public int Number { get; init; }` | [プロパティ](/csharp-learn-ja/oop/03-properties/) |
| トップレベルステートメント | プログラムの入口の囲みを省略できます。 | `Console.WriteLine("出発");` | [はじめてのプログラム](/csharp-learn-ja/get-started/03-hello-world/) |
| 関係・論理パターン | 大小の条件や条件の組み合わせを書けます。 | `count is >= 1 and <= 8` | [パターンマッチング](/csharp-learn-ja/types/06-pattern-matching/) |

## C# 10

| 主な機能 | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| ファイルスコープ名前空間 | ファイル全体の所属名を一行で決めます。 | `namespace Station;` | [名前空間と複数ファイル](/csharp-learn-ja/oop/09-namespaces/) |
| `global using` | 同じプロジェクトの全ファイルで名前を省略できます。 | `global using System.Text;` | [名前空間と複数ファイル](/csharp-learn-ja/oop/09-namespaces/) |
| `record struct` | 中身で比べ、代入で中身をコピーする型です。 | `record struct Seat(int Row, int Column);` | [レコード](/csharp-learn-ja/types/05-records/) |
| ラムダ式の型の推定を拡充 | 引数の型などから、処理を入れる型も決められます。 | `var twice = (int n) => n * 2;` | [基礎・ラムダ式](/csharp-learn-ja/functional-and-linq/01-delegates-and-lambdas/) |

## C# 11

| 主な機能 | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| 生文字列リテラル | 引用符や改行を、そのまま文字列に書けます。 | `string label = """行先は"北口"です""";` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| `required` | 作る側に、値の設定を必須にできます。 | `public required string Label { get; init; }` | [プロパティ](/csharp-learn-ja/oop/03-properties/) |
| リストパターン | 並んだ要素の形で条件を指定できます。 | `scores is [100, ..]` | [パターンマッチング](/csharp-learn-ja/types/06-pattern-matching/) |
| ファイル内限定の型 | 同じファイルからだけ使える型を作れます。 | `file class Scratch { }` | [基礎・名前空間と複数ファイル](/csharp-learn-ja/oop/09-namespaces/) |

## C# 12

| 主な機能 | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| コレクション式 | 要素を角かっこに並べて入れ物を作れます。 | `int[] scores = [40, 70, 90];` | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| スプレッド要素 | 別の並びの中身を取り込めます。 | `int[] all = [10, ..scores];` | [コレクション](/csharp-learn-ja/control-flow/05-collections/) |
| プライマリコンストラクターの拡大 | 普通のクラスや構造体も、型名の後ろで値を受け取れます。 | `class Booth(int number) { }` | [コンストラクター](/csharp-learn-ja/oop/02-constructors/) |
| 型の別名の拡大 | タプルや配列にも短い名前を付けられます。 | `using Cell = (int Row, int Column);` | [基礎・名前空間と複数ファイル](/csharp-learn-ja/oop/09-namespaces/) |
| ラムダ式の省略可能な引数 | 小さな処理にも、引数を省いたときの値を置けます。 | `var twice = (int n = 3) => n * 2;` | [基礎・ラムダ式](/csharp-learn-ja/functional-and-linq/01-delegates-and-lambdas/) |
| `ref readonly` 引数 | 保存場所を渡して読み、書き換えを防ぐ指定です。 | `void Inspect(ref readonly Point point) { }` | [基礎・値型と参照型](/csharp-learn-ja/types/01-value-and-reference/) |

コレクション式には、入れ物の型が必要です。`int[] scores = [40, 70];` のように書きます。
普通のクラスのプライマリコンストラクターは、引数と同名の公開プロパティを自動では作りません。

## C# 13

| 主な機能 | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| `params` の対象拡大 | 個数を自由に渡せる引数に、配列以外も使えます。 | `void Record(params List<int> scores) { }` | [基礎・メソッド](/csharp-learn-ja/control-flow/06-methods/) |
| 新しい `Lock` 型への対応 | 複数の処理が同じ場所を同時に変更しないよう、順番を守れます。 | `lock (gate) { count++; }` | [基礎・非同期処理](/csharp-learn-ja/async-and-resources/02-async-await/) |
| `\e` | 端末の制御などに使う ESC 文字を書けます。 | `char escape = '\e';` | [基礎・文字列](/csharp-learn-ja/get-started/05-strings/) |
| 部分プロパティ | プロパティの宣言と動作を、別々の場所に書けます。 | `public partial int Count { get; }` | [基礎・名前空間と複数ファイル](/csharp-learn-ja/oop/09-namespaces/) |
| `ref struct` のインターフェース実装 | 保存場所に制限がある構造体でも、操作の約束を実装できます。 | `ref struct Cursor : IDisposable { public void Dispose() { } }` | [基礎・インターフェース](/csharp-learn-ja/oop/07-interfaces/) |

`lock` 文自体は以前からあります。ここでの新機能は、`gate` が `System.Threading.Lock` 型のときに専用の仕組みで順番を守る点です。
部分プロパティには、別途、動作を書く側の宣言が必要です。`ref struct` は、実装したインターフェース型の変数にそのまま入れることはできません。

## C# 14

| 主な機能 | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| 拡張メンバー | 既存の型に、プロパティなども後から足せます。 | `extension(string text) { public bool IsShort => text.Length < 4; }` | [拡張メソッド](/csharp-learn-ja/functional-and-linq/03-extension-methods/) |
| `field` | プロパティ用に自動で作られる保存場所を使えます。 | `public int Count { get; set => field = Math.Max(0, value); }` | [プロパティ](/csharp-learn-ja/oop/03-properties/) |
| null 条件付き代入 | 相手がある場合だけ、値を設定します。 | `ticket?.Label = "窓側";` | [基礎・null の扱い](/csharp-learn-ja/types/03-nullable/) |
| `nameof` の対象拡大 | 中に入れる型が未指定の型名も取り出せます。 | `nameof(Dictionary<,>)` | [基礎・ジェネリック](/csharp-learn-ja/oop/08-generics/) |
| ラムダ式の引数指定を短縮 | 型を省略した引数にも `ref` などを付けられます。 | `Adjust adjust = (ref count) => count++;` | [基礎・ラムダ式](/csharp-learn-ja/functional-and-linq/01-delegates-and-lambdas/) |
| 複合代入の独自定義 | 自分の型で `+=` などの動作を直接決められます。 | `public void operator +=(int amount) { count += amount; }` | [基礎・演算子の定義](/csharp-learn-ja/types/07-equality-and-operators/) |
| Span の暗黙変換を拡大 | 配列の一部分などを、コピーせず扱う型へ渡しやすくなります。 | `ReadOnlySpan<object> view = new string[] { "北口" };` | [基礎・配列](/csharp-learn-ja/control-flow/04-arrays/) |

拡張ブロックは、型引数を持たない、一番外側の `static` クラスに置きます。
ラムダ式の例は、`delegate void Adjust(ref int count);` という型を用意した場合です。
Span の例は、C# 14 で組み合わせられるようになった、要素型の変換と読み取り専用の見方への変換を示しています。

`field` は C# 13 では試験提供でした。この表では、正式に使えるようになった C# 14 に載せています。
null 条件付き代入は、相手が `null` なら右側の計算も実行しません。

調べる対象を変えるときは、[キーワード一覧](/csharp-learn-ja/reference/keywords/)か[逆引き](/csharp-learn-ja/reference/howto/)へ進めます。
