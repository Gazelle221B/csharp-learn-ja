---
title: キーワード一覧
description: C# 14 の予約語と主な文脈キーワードを、使い道・短い例・学ぶページから探せます。
tldr:
  - '🎯 見かけたキーワードの意味を調べられる!'
  - '💡 用途別の表から学ぶページへ進む'
  - '⚠️ 同じ単語でも書く場所で意味が変わる'
references:
  - title: 'Microsoft Learn — C# のキーワード'
    url: https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/
  - title: 'Microsoft Learn — 組み込み型'
    url: https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/built-in-types
  - title: 'Microsoft Learn — field'
    url: https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/field
  - title: 'Microsoft Learn — extension'
    url: https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/extension
  - title: 'Microsoft Learn — ジャンプ文'
    url: https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/jump-statements
  - title: 'Microsoft Learn — 型パラメーターの制約'
    url: https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/generics/constraints-on-type-parameters
  - title: 'Microsoft Learn — メソッドのパラメーター'
    url: https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/method-parameters
  - title: 'Microsoft Learn — unsafe コード'
    url: https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/unsafe-code
prev: false
next: false
sidebar:
  order: 3
---

**予約語**は、言語が使い道を決めている単語です。変数名にする場合は、`int @class = 4;` のように先頭へ `@` を付けます。
**文脈キーワード**は、特定の書き方の中で役割を持つ単語です。たとえば `var` は変数の宣言で使いますが、`int var = 4;` のように名前にもできます。

ここでは C# 14 を対象に、予約語 77 語と主な文脈キーワードを掲載します。例は書き方を示す断片です。`item` などの名前や、外側のクラス・メソッドは必要に応じて補ってください。
日本語の意味から探すときは、[あいうえお順の索引](#あいうえお順の索引)を使えます。
「下準備」と付けたリンクは、その機能を読むために先に知っておく内容です。詳しい条件は、表の後にある公式資料で確認できます。

## 予約語

### 値と型

| キーワード | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| <a id="kw-bool"></a>`bool` | はい・いいえのどちらかを入れます。 | `bool open = true;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| <a id="kw-byte"></a>`byte` | 0〜255 の整数を入れます。 | `byte level = 200;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| <a id="kw-char"></a>`char` | 文字を表す16ビットの値です。絵文字によっては複数個分が必要です。 | `char mark = '森';` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| <a id="kw-decimal"></a>`decimal` | 十進の小数を扱います。金額の計算などに使います。 | `decimal fare = 340.5m;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| <a id="kw-double"></a>`double` | 広い範囲の小数を近似して扱います。 | `double height = 1.72;` | [型変換](/csharp-learn-ja/get-started/07-type-conversion/) |
| <a id="kw-false"></a>`false` | 条件が成り立たないことを表します。 | `bool sold = false;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| <a id="kw-float"></a>`float` | `double` より少ない領域で小数を近似します。 | `float speed = 2.5f;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| <a id="kw-int"></a>`int` | およそマイナス21億〜21億の整数です。 | `int seats = 18;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| <a id="kw-long"></a>`long` | `int` より広い範囲の整数です。 | `long distance = 6_000_000_000L;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| <a id="kw-null"></a>`null` | 指し示す相手や値がないことを表します。 | `string? note = null;` | [null の扱い](/csharp-learn-ja/types/03-nullable/) |
| <a id="kw-object"></a>`object` | クラスや構造体に共通する土台です。 | `object item = 18;` | [継承](/csharp-learn-ja/oop/05-inheritance/) |
| <a id="kw-sbyte"></a>`sbyte` | -128〜127 の整数を入れます。 | `sbyte offset = -8;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| <a id="kw-short"></a>`short` | -32,768〜32,767 の整数を入れます。 | `short floor = -2;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| <a id="kw-string"></a>`string` | 文字の並びを扱います。 | `string label = "本棚";` | [文字列](/csharp-learn-ja/get-started/05-strings/) |
| <a id="kw-true"></a>`true` | 条件が成り立つことを表します。 | `bool ready = true;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| <a id="kw-uint"></a>`uint` | 0〜4,294,967,295 の整数です。 | `uint count = 30u;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| <a id="kw-ulong"></a>`ulong` | 0 以上の、64ビットの整数です。 | `ulong total = 9_000_000_000UL;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| <a id="kw-ushort"></a>`ushort` | 0〜65,535 の整数です。 | `ushort port = 8080;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |

### 分岐と繰り返し

| キーワード | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| <a id="kw-break"></a>`break` | 今いる繰り返しや `switch` 文を抜けます。 | `if (count == 0) break;` | [繰り返し](/csharp-learn-ja/control-flow/03-loops/) |
| <a id="kw-case"></a>`case` | `switch` 文で当てはまる場合を選びます。 | `case 2: break;` | [switch 文と switch 式](/csharp-learn-ja/control-flow/02-switch/) |
| <a id="kw-continue"></a>`continue` | 繰り返しの残りを飛ばし、次の回へ進みます。 | `if (skip) continue;` | [繰り返し](/csharp-learn-ja/control-flow/03-loops/) |
| <a id="kw-default"></a>`default` | 型の初期値、または `switch` 文の残りの場合です。 | `int count = default;` | [値型と参照型](/csharp-learn-ja/types/01-value-and-reference/)・[switch](/csharp-learn-ja/control-flow/02-switch/) |
| <a id="kw-do"></a>`do` | 本体を1回実行してから、続ける条件を調べます。 | `do { count--; } while (count > 0);` | [繰り返し](/csharp-learn-ja/control-flow/03-loops/) |
| <a id="kw-else"></a>`else` | `if` の条件に当てはまらない場合です。 | `if (open) Enter(); else Wait();` | [条件分岐 if](/csharp-learn-ja/control-flow/01-if/) |
| <a id="kw-for"></a>`for` | 準備・条件・毎回の更新をまとめて繰り返します。 | `for (int i = 0; i < 4; i++) Print(i);` | [繰り返し](/csharp-learn-ja/control-flow/03-loops/) |
| <a id="kw-foreach"></a>`foreach` | 入れ物から1個ずつ取り出します。 | `foreach (var book in books) Print(book);` | [配列](/csharp-learn-ja/control-flow/04-arrays/) |
| <a id="kw-goto"></a>`goto` | 同じメソッド内の指定した目印へ移ります。 | `goto finish;` | [下準備・繰り返し](/csharp-learn-ja/control-flow/03-loops/) |
| <a id="kw-if"></a>`if` | 条件に合うときだけ実行します。 | `if (seats > 0) Enter();` | [条件分岐 if](/csharp-learn-ja/control-flow/01-if/) |
| <a id="kw-switch"></a>`switch` | 値や条件に応じて処理や結果を選びます。 | `var fee = age switch { < 12 => 0, _ => 400 };` | [switch 文と switch 式](/csharp-learn-ja/control-flow/02-switch/) |
| <a id="kw-while"></a>`while` | 条件に合っている間、繰り返します。 | `while (count > 0) count--;` | [繰り返し](/csharp-learn-ja/control-flow/03-loops/) |

### 型の設計と公開範囲

| キーワード | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| <a id="kw-abstract"></a>`abstract` | そのまま作れない土台や、中身を後へ任せる処理です。 | `abstract class Vehicle { }` | [多態性と抽象クラス](/csharp-learn-ja/oop/06-polymorphism/) |
| <a id="kw-base"></a>`base` | 継承元の作り方や処理を使います。 | `base.ToString()` | [継承](/csharp-learn-ja/oop/05-inheritance/) |
| <a id="kw-class"></a>`class` | データと処理をまとめる設計図を作ります。 | `class Shelf { }` | [クラスとオブジェクト](/csharp-learn-ja/oop/01-classes/) |
| <a id="kw-const"></a>`const` | 実行する前に値が決まり、その値は書き換えられません。 | `const int Limit = 24;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| <a id="kw-enum"></a>`enum` | 決まった選択肢に名前を付けます。 | `enum Season { Spring, Summer }` | [列挙型](/csharp-learn-ja/types/02-enums/) |
| <a id="kw-interface"></a>`interface` | 「この操作ができる」という約束を作ります。 | `interface IPrintable { void Print(); }` | [インターフェース](/csharp-learn-ja/oop/07-interfaces/) |
| <a id="kw-internal"></a>`internal` | 同じアセンブリ（通常は同じプロジェクトから作るもの）の内側で使えます。 | `internal class Shelf { }` | [カプセル化とプロパティ](/csharp-learn-ja/oop/03-properties/) |
| <a id="kw-namespace"></a>`namespace` | 型の名前をグループにまとめます。 | `namespace ReadingRoom;` | [名前空間と複数ファイル](/csharp-learn-ja/oop/09-namespaces/) |
| <a id="kw-new"></a>`new` | 新しく作ります。継承元の同名の機能を隠す用途もあります。 | `var shelf = new Shelf();` | [クラス](/csharp-learn-ja/oop/01-classes/)・[多態性](/csharp-learn-ja/oop/06-polymorphism/) |
| <a id="kw-override"></a>`override` | 継承元で差し替え可能な処理を作り直します。 | `public override string ToString() => "棚";` | [多態性と抽象クラス](/csharp-learn-ja/oop/06-polymorphism/) |
| <a id="kw-private"></a>`private` | その型の内側だけで使います。 | `private int stock;` | [カプセル化とプロパティ](/csharp-learn-ja/oop/03-properties/) |
| <a id="kw-protected"></a>`protected` | そのクラスと継承先から使います。 | `protected int capacity;` | [継承](/csharp-learn-ja/oop/05-inheritance/) |
| <a id="kw-public"></a>`public` | 外から使えるようにします。外側の型の公開範囲にも従います。 | `public int Count { get; set; }` | [カプセル化とプロパティ](/csharp-learn-ja/oop/03-properties/) |
| <a id="kw-readonly"></a>`readonly` | フィールドへの代入を宣言時や初期準備の処理に限ります。 | `readonly int capacity = 12;` | [値型と参照型](/csharp-learn-ja/types/01-value-and-reference/) |
| <a id="kw-sealed"></a>`sealed` | クラスの継承や、上書き済みの処理の再上書きを止めます。 | `sealed class Ticket { }` | [継承](/csharp-learn-ja/oop/05-inheritance/) |
| <a id="kw-static"></a>`static` | 1個ずつ作った物ではなく、型に属する機能です。 | `static int Count;` | [静的メンバー](/csharp-learn-ja/oop/04-static/) |
| <a id="kw-struct"></a>`struct` | 代入すると中身がコピーされる型を作ります。 | `struct Size { public int Width; }` | [値型と参照型](/csharp-learn-ja/types/01-value-and-reference/) |
| <a id="kw-this"></a>`this` | 今の物自身を指します。拡張する相手の指定にも使います。 | `this.count = count;` | [コンストラクター](/csharp-learn-ja/oop/02-constructors/)・[拡張メソッド](/csharp-learn-ja/functional-and-linq/03-extension-methods/) |
| <a id="kw-virtual"></a>`virtual` | 継承先で差し替えられる処理にします。 | `public virtual int Fee() => 400;` | [多態性と抽象クラス](/csharp-learn-ja/oop/06-polymorphism/) |

### メソッド・型の判定・受け渡し

| キーワード | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| <a id="kw-as"></a>`as` | 相手の型として扱えるか試し、失敗なら `null` にします。 | `var text = item as string;` | [多態性と抽象クラス](/csharp-learn-ja/oop/06-polymorphism/) |
| <a id="kw-delegate"></a>`delegate` | 処理を入れる変数の型や、名前のない処理を作ります。 | `delegate int Fee(int age);` | [デリゲートとラムダ式](/csharp-learn-ja/functional-and-linq/01-delegates-and-lambdas/) |
| <a id="kw-event"></a>`event` | 外から通知の受け取りを登録・解除できます。 | `public event EventHandler? Changed;` | [イベント](/csharp-learn-ja/functional-and-linq/02-events/) |
| <a id="kw-explicit"></a>`explicit` | 型名を明記して使う変換を定義します。 | `public static explicit operator int(Price p) => p.Yen;` | [等値性と演算子の定義](/csharp-learn-ja/types/07-equality-and-operators/) |
| <a id="kw-implicit"></a>`implicit` | 型名を明記せずに使える変換を定義します。 | `public static implicit operator Price(int n) => new(n);` | [等値性と演算子の定義](/csharp-learn-ja/types/07-equality-and-operators/) |
| <a id="kw-in"></a>`in` | `foreach` の取り出し元や、書き換えない引数を指定します。 | `void Show(in Size size) { }` | [値型と参照型](/csharp-learn-ja/types/01-value-and-reference/)・[配列](/csharp-learn-ja/control-flow/04-arrays/) |
| <a id="kw-is"></a>`is` | 型や値が条件に合うか調べます。 | `if (item is string text) Print(text);` | [パターンマッチング](/csharp-learn-ja/types/06-pattern-matching/) |
| <a id="kw-operator"></a>`operator` | 自作した型に足し算などの記号の働きを定義します。 | `public static Size operator +(Size a, Size b) => new();` | [等値性と演算子の定義](/csharp-learn-ja/types/07-equality-and-operators/) |
| <a id="kw-out"></a>`out` | メソッドから値を書き込んで返す引数です。 | `int.TryParse("18", out int count);` | [型変換](/csharp-learn-ja/get-started/07-type-conversion/) |
| <a id="kw-params"></a>`params` | 呼び出す側で引数を複数並べられます。 | `int Sum(params int[] values) => values.Sum();` | [メソッド](/csharp-learn-ja/control-flow/06-methods/) |
| <a id="kw-ref"></a>`ref` | 呼び出し元の変数など、同じ置き場所を使います。 | `void Add(ref int n) { n++; }` | [値型と参照型](/csharp-learn-ja/types/01-value-and-reference/) |
| <a id="kw-return"></a>`return` | メソッドを終え、必要なら値を返します。 | `return count + 1;` | [メソッド](/csharp-learn-ja/control-flow/06-methods/) |
| <a id="kw-typeof"></a>`typeof` | 型についての情報を取り出します。 | `typeof(int).Name` | [ジェネリック](/csharp-learn-ja/oop/08-generics/) |
| <a id="kw-void"></a>`void` | メソッドが値を返さないことを示します。 | `void Ring() { }` | [メソッド](/csharp-learn-ja/control-flow/06-methods/) |

### 失敗への対応と後片付け

| キーワード | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| <a id="kw-catch"></a>`catch` | 途中で起きた失敗を受け取ります。 | `catch (FormatException) { }` | [例外処理](/csharp-learn-ja/control-flow/07-exceptions/) |
| <a id="kw-checked"></a>`checked` | 整数の計算・変換で、範囲を超えると知らせます。 | `checked(count + 1)` | [型変換](/csharp-learn-ja/get-started/07-type-conversion/) |
| <a id="kw-finally"></a>`finally` | `try` を抜ける際に、後片付けなどを実行します。 | `finally { reader.Dispose(); }` | [例外処理](/csharp-learn-ja/control-flow/07-exceptions/) |
| <a id="kw-throw"></a>`throw` | 失敗を知らせます。受け取った失敗を送り直す用途もあります。 | `throw new ArgumentException("空欄です");` | [例外処理](/csharp-learn-ja/control-flow/07-exceptions/) |
| <a id="kw-try"></a>`try` | 失敗への対応や後片付けを付ける範囲です。 | `try { Read(); } catch (IOException) { }` | [例外処理](/csharp-learn-ja/control-flow/07-exceptions/) |
| <a id="kw-unchecked"></a>`unchecked` | 整数の桁あふれを例外として扱わない範囲です。 | `unchecked(int.MaxValue + 1)` | [型変換](/csharp-learn-ja/get-started/07-type-conversion/) |
| <a id="kw-using"></a>`using` | 使い終わりの後片付け、または名前空間の省略に使います。 | `using var reader = new StringReader("棚");` | [リソースの破棄](/csharp-learn-ja/async-and-resources/01-dispose-and-using/)・[名前空間](/csharp-learn-ja/oop/09-namespaces/) |

### メモリ・外部連携・同時実行

これらは第1期の範囲を超える使い方です。メモリは「プログラムが値を置く場所」、スレッドは「処理を進める係」と考えてください。
ポインターは、メモリ上の位置を直接示す値です。`unsafe`・`fixed` の例には、プロジェクトで危険な操作を許可する設定も必要です。

| キーワード | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| <a id="kw-extern"></a>`extern` | 処理の本体を外部に任せることなどを示します。 | `[DllImport("native")] static extern int Read();` | [下準備・メソッド](/csharp-learn-ja/control-flow/06-methods/) |
| <a id="kw-fixed"></a>`fixed` | ポインターで触る間、対象がメモリ内で動かないようにします。 | `fixed (int* p = values) { }` | [下準備・値型と参照型](/csharp-learn-ja/types/01-value-and-reference/) |
| <a id="kw-lock"></a>`lock` | 同じ鍵を使う係が、同時に中へ入るのを防ぎます。 | `lock (gate) { count++; }` | [下準備・非同期処理](/csharp-learn-ja/async-and-resources/02-async-await/) |
| <a id="kw-sizeof"></a>`sizeof` | 値を置くために必要なバイト数を調べます。 | `sizeof(int)` | [下準備・値型と参照型](/csharp-learn-ja/types/01-value-and-reference/) |
| <a id="kw-stackalloc"></a>`stackalloc` | 呼び出し中に使う一時的な作業領域を確保します。 | `Span<int> work = stackalloc int[4];` | [下準備・値型と参照型](/csharp-learn-ja/types/01-value-and-reference/) |
| <a id="kw-unsafe"></a>`unsafe` | ポインターなどを使える範囲を指定します。 | `unsafe { int* p = null; }` | [下準備・値型と参照型](/csharp-learn-ja/types/01-value-and-reference/) |
| <a id="kw-volatile"></a>`volatile` | 共有する値の読み書きについて、一部の並べ替えを制限します。 | `volatile bool stopped;` | [下準備・非同期処理](/csharp-learn-ja/async-and-resources/02-async-await/) |

`volatile` だけでは `count++` のような複数の操作を安全にまとめられません。
詳しくは公式の [unsafe コード](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/unsafe-code)、[lock 文](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/lock)、[volatile](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/volatile)、[extern](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/extern)、[goto 文](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/jump-statements#the-goto-statement)で確認できます。

## 主な文脈キーワード

### 変数・型・名前

| キーワード | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| <a id="kw-var"></a>`var` | 右辺を調べて、変数の型を決めてもらいます。 | `var count = 18;` | [変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| <a id="kw-dynamic"></a>`dynamic` | 呼び出せる処理などの確認を、実行する時まで待ちます。 | `dynamic item = "棚";` | [下準備・変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| <a id="kw-nint"></a>`nint` | 実行環境に合わせた大きさの、符号付き整数です。 | `nint offset = 12;` | [下準備・変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| <a id="kw-nuint"></a>`nuint` | 実行環境に合わせた大きさの、0以上の整数です。 | `nuint size = 16;` | [下準備・変数と型](/csharp-learn-ja/get-started/04-variables-and-types/) |
| <a id="kw-record"></a>`record` | 中身の値で等しいか調べられる型を作ります。 | `record Ticket(string Seat);` | [レコード](/csharp-learn-ja/types/05-records/) |
| <a id="kw-with"></a>`with` | 指定部分を変えたコピーを作ります。 | `var next = ticket with { Seat = "B4" };` | [レコード](/csharp-learn-ja/types/05-records/) |
| <a id="kw-partial"></a>`partial` | 1つの型などの定義を、複数の場所に分けます。 | `partial class Shelf { }` | [名前空間と複数ファイル](/csharp-learn-ja/oop/09-namespaces/) |
| <a id="kw-file"></a>`file` | 型を同じファイル内だけで使えるようにします。 | `file class Helper { }` | [下準備・名前空間と複数ファイル](/csharp-learn-ja/oop/09-namespaces/) |
| <a id="kw-global"></a>`global` | 全ファイルへ `using` を適用したり、名前の根元を指したりします。 | `global using System.Text;` | [名前空間と複数ファイル](/csharp-learn-ja/oop/09-namespaces/) |
| <a id="kw-alias"></a>`alias` | 外部参照に付けた別名を使う宣言です。 | `extern alias OldLibrary;` | [下準備・名前空間と複数ファイル](/csharp-learn-ja/oop/09-namespaces/) |
| <a id="kw-nameof"></a>`nameof` | 変数や型などの名前を文字列にします。 | `nameof(count)` | [下準備・文字列](/csharp-learn-ja/get-started/05-strings/) |

### プロパティ・通知・拡張

プロパティは、値を読む・入れる操作を、変数に近い書き方で使う窓口です。

| キーワード | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| <a id="kw-get"></a>`get` | プロパティから値を読み出す処理です。 | `public int Count { get; set; }` | [カプセル化とプロパティ](/csharp-learn-ja/oop/03-properties/) |
| <a id="kw-set"></a>`set` | プロパティに値を入れる処理です。 | `set { count = value; }` | [カプセル化とプロパティ](/csharp-learn-ja/oop/03-properties/) |
| <a id="kw-init"></a>`init` | 作成時の初期設定でだけ値を入れられます。 | `public string Name { get; init; } = "";` | [カプセル化とプロパティ](/csharp-learn-ja/oop/03-properties/) |
| <a id="kw-required"></a>`required` | 作るときに値の設定を求めます。 | `public required string Name { get; init; }` | [カプセル化とプロパティ](/csharp-learn-ja/oop/03-properties/) |
| <a id="kw-field"></a>`field` | プロパティ用に自動で用意される保存場所です。 | `public string Name { get; set => field = value.Trim(); } = "";` | [カプセル化とプロパティ](/csharp-learn-ja/oop/03-properties/) |
| <a id="kw-value"></a>`value` | `set` などへ渡された値です。 | `set { count = value; }` | [カプセル化とプロパティ](/csharp-learn-ja/oop/03-properties/) |
| <a id="kw-add"></a>`add` | 通知の受け取りを登録するときの処理です。 | `add { handlers += value; }` | [下準備・イベント](/csharp-learn-ja/functional-and-linq/02-events/) |
| <a id="kw-remove"></a>`remove` | 通知の受け取りを解除するときの処理です。 | `remove { handlers -= value; }` | [下準備・イベント](/csharp-learn-ja/functional-and-linq/02-events/) |
| <a id="kw-extension"></a>`extension` | 既存の型へ追加する操作をまとめます。 | `extension(string text) { public bool IsBlank => text.Length == 0; }` | [拡張メソッド](/csharp-learn-ja/functional-and-linq/03-extension-methods/) |

### 条件・非同期・順番に返す処理

| キーワード | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| <a id="kw-and"></a>`and` | パターンの両方の条件を満たすか調べます。 | `age is >= 12 and < 18` | [パターンマッチング](/csharp-learn-ja/types/06-pattern-matching/) |
| <a id="kw-or"></a>`or` | パターンのどちらかの条件を満たすか調べます。 | `day is 6 or 7` | [パターンマッチング](/csharp-learn-ja/types/06-pattern-matching/) |
| <a id="kw-not"></a>`not` | パターンに当てはまらないか調べます。 | `item is not null` | [パターンマッチング](/csharp-learn-ja/types/06-pattern-matching/) |
| <a id="kw-when"></a>`when` | 分岐先や受け取る例外へ、追加条件を付けます。 | `case int n when n > 0: break;` | [switch](/csharp-learn-ja/control-flow/02-switch/)・[例外処理](/csharp-learn-ja/control-flow/07-exceptions/) |
| <a id="kw-async"></a>`async` | 途中で待ち合わせできるメソッドなどを作ります。 | `async Task Pause() { await Task.Delay(20); }` | [非同期処理 async/await](/csharp-learn-ja/async-and-resources/02-async-await/) |
| <a id="kw-await"></a>`await` | 処理の完了を待ち、結果があれば受け取ります。 | `await Task.Delay(20);` | [非同期処理 async/await](/csharp-learn-ja/async-and-resources/02-async-await/) |
| <a id="kw-yield"></a>`yield` | 求められるたびに次の値を返す処理を作ります。 | `yield return 18;` | [イテレーター](/csharp-learn-ja/functional-and-linq/04-iterators/) |

### データを探す・並べる・まとめる

次の単語は、データを探して加工する LINQ のクエリ式で使います。表の例の `n` は、取り出した1個の値です。

| キーワード | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| <a id="kw-from"></a>`from` | データをどこから取り出すか決めます。 | `from n in numbers select n` | [LINQ を使いこなす](/csharp-learn-ja/functional-and-linq/06-linq-advanced/) |
| <a id="kw-where"></a>`where` | 条件に合うデータを残します。型に条件を付ける用途もあります。 | `from n in numbers where n > 0 select n` | [LINQ](/csharp-learn-ja/functional-and-linq/06-linq-advanced/)・[ジェネリック](/csharp-learn-ja/oop/08-generics/) |
| <a id="kw-select"></a>`select` | どんな値を取り出すか決めます。 | `from n in numbers select n * 2` | [LINQ を使いこなす](/csharp-learn-ja/functional-and-linq/06-linq-advanced/) |
| <a id="kw-orderby"></a>`orderby` | 並べる基準を指定します。 | `from n in numbers orderby n select n` | [LINQ を使いこなす](/csharp-learn-ja/functional-and-linq/06-linq-advanced/) |
| <a id="kw-ascending"></a>`ascending` | 小さい順に並べます。 | `from n in numbers orderby n ascending select n` | [LINQ を使いこなす](/csharp-learn-ja/functional-and-linq/06-linq-advanced/) |
| <a id="kw-descending"></a>`descending` | 大きい順に並べます。 | `from n in numbers orderby n descending select n` | [LINQ を使いこなす](/csharp-learn-ja/functional-and-linq/06-linq-advanced/) |
| <a id="kw-group"></a>`group` | 同じ基準のデータをまとめます。 | `from n in numbers group n by n % 2` | [LINQ を使いこなす](/csharp-learn-ja/functional-and-linq/06-linq-advanced/) |
| <a id="kw-by"></a>`by` | グループにまとめる基準を指定します。 | `from n in numbers group n by n % 2` | [LINQ を使いこなす](/csharp-learn-ja/functional-and-linq/06-linq-advanced/) |
| <a id="kw-into"></a>`into` | まとめた結果などに名前を付けて続けます。 | `group n by n % 2 into g select g.Count()` | [LINQ を使いこなす](/csharp-learn-ja/functional-and-linq/06-linq-advanced/) |
| <a id="kw-join"></a>`join` | 2つのデータの集まりを、値の一致で結びます。 | `join b in books on a.BookId equals b.Id` | [LINQ を使いこなす](/csharp-learn-ja/functional-and-linq/06-linq-advanced/) |
| <a id="kw-on"></a>`on` | 結び付ける条件の左側を指定します。 | `join b in books on a.BookId equals b.Id` | [LINQ を使いこなす](/csharp-learn-ja/functional-and-linq/06-linq-advanced/) |
| <a id="kw-equals"></a>`equals` | 結び付ける2つの値が同じか調べます。 | `join b in books on a.BookId equals b.Id` | [LINQ を使いこなす](/csharp-learn-ja/functional-and-linq/06-linq-advanced/) |
| <a id="kw-let"></a>`let` | 途中の計算結果に名前を付けます。 | `from n in numbers let twice = n * 2 select twice` | [LINQ を使いこなす](/csharp-learn-ja/functional-and-linq/06-linq-advanced/) |

### 型の条件と参照の制約

| キーワード | ひとことで言うと | 短い例 | 学ぶページ |
| --- | --- | --- | --- |
| <a id="kw-notnull"></a>`notnull` | 型を後から選ぶとき、null を許す型を除きます。違反は警告です。 | `class Box<T> where T : notnull { }` | [下準備・ジェネリック](/csharp-learn-ja/oop/08-generics/) |
| <a id="kw-unmanaged"></a>`unmanaged` | 中に他の物への参照を含まない値型に限ります。 | `class Buffer<T> where T : unmanaged { }` | [下準備・ジェネリック](/csharp-learn-ja/oop/08-generics/) |
| <a id="kw-allows"></a>`allows` | 型を後から選ぶとき、`ref struct` も受け入れます。 | `class Reader<T> where T : allows ref struct { }` | [下準備・ジェネリック](/csharp-learn-ja/oop/08-generics/) |
| <a id="kw-scoped"></a>`scoped` | 渡された参照などを、その範囲の外へ持ち出させません。 | `void Show(scoped in Size size) { }` | [下準備・値型と参照型](/csharp-learn-ja/types/01-value-and-reference/) |

`dynamic` の詳しい動作は [組み込み参照型](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/reference-types#the-dynamic-type)、型の条件は [型パラメーターの制約](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/generics/constraints-on-type-parameters)、参照を使える範囲は [変数の宣言](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/declarations#scoped-ref)に説明があります。

## あいうえお順の索引

意味の日本語を読み順で並べています。単語を押すと、このページの該当行へ移動します。

| 読み・探したいこと | キーワード |
| --- | --- |
| あたいがない・値がない | [`null`](#kw-null) |
| あたいをかえす・値を返す | [`return`](#kw-return) |
| あたらしくつくる・新しく作る | [`new`](#kw-new) |
| あつかえるか・型として扱えるか試す | [`as`](#kw-as) |
| いちどはじっこう・一度は実行 | [`do`](#kw-do) |
| いっちするか・一致するか | [`is`](#kw-is)・[`equals`](#kw-equals) |
| いれたあたい・入れた値 | [`value`](#kw-value) |
| うけついでさしかえる・継承先で差し替える | [`virtual`](#kw-virtual) |
| うけつぎをとめる・継承や再上書きを止める | [`sealed`](#kw-sealed) |
| うけとる・受け取る例外 | [`catch`](#kw-catch) |
| うわがき・上書き | [`override`](#kw-override) |
| えらぶ・選ぶ値 | [`select`](#kw-select)・[`switch`](#kw-switch) |
| おおきいじゅん・大きい順 | [`descending`](#kw-descending) |
| おなじばしょ・同じ場所を渡す | [`ref`](#kw-ref) |
| がいぶのなまえ・外部の参照に付けた別名 | [`alias`](#kw-alias) |
| かきかえない・書き換えない | [`const`](#kw-const)・[`readonly`](#kw-readonly) |
| かきこむ・値を書き込む | [`set`](#kw-set) |
| かぎをかける・鍵をかける | [`lock`](#kw-lock) |
| かた・型を決めてもらう | [`var`](#kw-var) |
| かたそのもの・型そのものに属する | [`static`](#kw-static) |
| かたにしぼる・型に条件を付ける | [`notnull`](#kw-notnull)・[`unmanaged`](#kw-unmanaged)・[`allows`](#kw-allows) |
| かたのじょうほう・型の情報 | [`typeof`](#kw-typeof) |
| かりのさぎょうばしょ・仮の作業場所を確保する | [`stackalloc`](#kw-stackalloc) |
| かわりにえらぶ・残りの場合を選ぶ | [`default`](#kw-default) |
| きけんなそうさ・危険な操作 | [`unsafe`](#kw-unsafe) |
| きょかするはんい・許可する範囲を絞る | [`private`](#kw-private)・[`protected`](#kw-protected) |
| くみあわせる・条件を組み合わせる | [`and`](#kw-and)・[`or`](#kw-or)・[`not`](#kw-not) |
| くりかえし・繰り返し | [`for`](#kw-for)・[`foreach`](#kw-foreach)・[`while`](#kw-while) |
| けいさんのきごう・計算の記号を定義する | [`operator`](#kw-operator) |
| けいしょうもと・継承元 | [`base`](#kw-base) |
| けんさをはずす・桁あふれの検査を外す | [`unchecked`](#kw-unchecked) |
| こうかい・公開 | [`public`](#kw-public)・[`internal`](#kw-internal) |
| こがたのせいすう・小型の整数 | [`byte`](#kw-byte)・[`sbyte`](#kw-sbyte)・[`short`](#kw-short)・[`ushort`](#kw-ushort) |
| ことなるかたへ・別の型に変える | [`explicit`](#kw-explicit)・[`implicit`](#kw-implicit) |
| こぴー・コピーを作る | [`with`](#kw-with)・[`struct`](#kw-struct) |
| さいごのかたづけ・最後の片付け | [`finally`](#kw-finally)・[`using`](#kw-using) |
| さいしょにためす・失敗に備えて処理を試す | [`try`](#kw-try) |
| さきへとぶ・目印に飛ぶ | [`goto`](#kw-goto) |
| さくじょする・通知の登録を外す | [`remove`](#kw-remove) |
| じっこうじにきめる・実行時に使える処理を調べる | [`dynamic`](#kw-dynamic) |
| しっぱいをしらせる・失敗を知らせる | [`throw`](#kw-throw) |
| じぶんをさす・自分自身を指す | [`this`](#kw-this) |
| しぼりこみ・絞り込み | [`where`](#kw-where) |
| しょうすう・小数の近似値 | [`float`](#kw-float) |
| しょきせってい・初期設定で入れる | [`init`](#kw-init) |
| しょりをかくちょう・既存の型に処理を足す | [`extension`](#kw-extension) |
| しょりをしまう・呼び出す処理をしまう | [`delegate`](#kw-delegate) |
| すうち・数値を入れる | [`int`](#kw-int)・[`double`](#kw-double)・[`decimal`](#kw-decimal) |
| すべてのかた・すべての型に共通する土台 | [`object`](#kw-object) |
| すべてのふぁいる・すべてのファイルで名前を省く | [`global`](#kw-global) |
| せっけいず・設計図を作る | [`class`](#kw-class) |
| せっていひっす・設定必須 | [`required`](#kw-required) |
| そとにまかせる・処理を外に任せる | [`extern`](#kw-extern) |
| そとへかえさない・外へ返さない参照 | [`scoped`](#kw-scoped) |
| ちいさいじゅん・小さい順 | [`ascending`](#kw-ascending) |
| ついかじょうけん・追加条件 | [`when`](#kw-when) |
| つうち・通知を受け取る | [`event`](#kw-event)・[`add`](#kw-add) |
| つぎのかい・次の回へ進む | [`continue`](#kw-continue) |
| つぎへつなぐ・名前を付けて処理を続ける | [`into`](#kw-into) |
| でーたのとりだしもと・データの取り出し元 | [`in`](#kw-in) |
| とちゅうのあたい・途中の値に名前を付ける | [`let`](#kw-let) |
| とりだす・取り出す元 | [`from`](#kw-from) |
| なかみでくらべる・中身で比べる | [`record`](#kw-record) |
| なまえ・名前を文字列にする | [`nameof`](#kw-nameof) |
| なまえのまとまり・名前のまとまり | [`namespace`](#kw-namespace) |
| ならべる・並べる | [`orderby`](#kw-orderby) |
| にゅうりょくのかず・引数をいくつも渡す | [`params`](#kw-params) |
| ぬける・抜ける | [`break`](#kw-break) |
| ばあいわけ・場合分け | [`if`](#kw-if)・[`else`](#kw-else) |
| ばあいをえらぶ・場合を選ぶ | [`case`](#kw-case) |
| はいといいえ・はい／いいえ | [`bool`](#kw-bool)・[`true`](#kw-true)・[`false`](#kw-false) |
| ばいとすう・必要なバイト数を調べる | [`sizeof`](#kw-sizeof) |
| はんいのひろいせいすう・範囲の広い整数 | [`long`](#kw-long)・[`uint`](#kw-uint)・[`ulong`](#kw-ulong) |
| はんいをこえる・範囲を超える計算 | [`checked`](#kw-checked) |
| ひとつずつかえす・1つずつ返す | [`yield`](#kw-yield) |
| ふぁいるない・同じファイルだけから使う | [`file`](#kw-file) |
| ふくすうのばしょ・複数の場所へ分ける | [`partial`](#kw-partial) |
| へんすうにかきこむ・呼び出し元の変数に書き込む | [`out`](#kw-out) |
| ほかのしょりときょうゆう・共有する値を読み書きする | [`volatile`](#kw-volatile) |
| ほぞんばしょ・保存場所 | [`field`](#kw-field) |
| ほぞんばしょをとめる・保存場所を移動させない | [`fixed`](#kw-fixed) |
| まちあわせ・待ち合わせ | [`async`](#kw-async)・[`await`](#kw-await) |
| まとめる・まとめる基準 | [`group`](#kw-group)・[`by`](#kw-by) |
| むすびつける・結び付ける | [`join`](#kw-join)・[`on`](#kw-on) |
| もじ・文字の並び | [`string`](#kw-string)・[`char`](#kw-char) |
| もどりちがない・戻り値がない | [`void`](#kw-void) |
| やくそく・約束を作る | [`interface`](#kw-interface) |
| ゆだねる・中身を継承先に委ねる | [`abstract`](#kw-abstract) |
| よみだす・読み出す | [`get`](#kw-get) |
| りようかんきょうにあわせる・利用環境に合った整数 | [`nint`](#kw-nint)・[`nuint`](#kw-nuint) |
| れつきょ・列挙する選択肢 | [`enum`](#kw-enum) |

書き方を目的から探す場合は、[逆引き](/csharp-learn-ja/reference/howto/)へ進めます。
