# カリキュラム

対象: C# 14 / .NET 10。プログラミング自体が初めての人から、他言語経験者まで。
各モジュールは 1 ページ。ページ内で「導入 → 単元(見出し)ごとの説明とコード → 演習 → 知識チェック → まとめ」の順に並べる。
「扱う内容」は最低限の範囲。順序の参考にした ufcpp.net の文章や例は使わない(docs/SPEC.md の著作権方針)。

## 1. `get-started` はじめての C#
| No | slug | タイトル | 扱う内容 |
|---|---|---|---|
| 01 | `01-what-is-csharp` | C# と .NET | C# で何が作れるか、.NET・ランタイム・SDK の関係、コンパイルと実行の流れ、このサイトのブラウザ実行の使い方 |
| 02 | `02-setup` | 開発環境を用意する | .NET 10 SDK のインストール(Windows / macOS / Linux)、VS Code + C# Dev Kit、Visual Studio、`dotnet new console`・`dotnet run`、1 ファイルだけで動かす `dotnet run app.cs`、スマホだけで学ぶ場合はこのサイトの実行機能で足りること |
| 03 | `03-hello-world` | はじめてのプログラム | トップレベルステートメント、文とセミコロン、`Console.WriteLine` と `Write`、コメント(`//`、`/* */`、`///`)、`Console.ReadLine`、`Main` メソッドとの関係、よくあるコンパイルエラーの読み方 |
| 04 | `04-variables-and-types` | 変数と型 | 宣言と代入、`int`・`long`・`double`・`decimal`・`bool`・`char`・`string`、リテラル(桁区切り `1_000`、`0x`、`0b`、接尾辞 `m` `L` `f`)、`var`、`const`、名前の付け方、スコープ |
| 05 | `05-strings` | 文字列 | 連結、文字列補間と書式(`{x:N2}` など)、エスケープ、逐語的文字列 `@""`、生文字列リテラル `"""`、よく使うメソッド(`Length`、`Substring`、`Contains`、`Split`、`Replace`、`ToUpper`、`Trim`)、`char` との関係、不変であること |
| 06 | `06-operators` | 演算子 | 算術(整数の割り算と剰余)、比較、論理(`&&` `||` `!` と短絡評価)、代入・複合代入、`++` `--`、優先順位とかっこ |
| 07 | `07-type-conversion` | 型変換 | 暗黙と明示の変換(キャスト)、桁あふれと `checked`、`int.Parse` と `TryParse`(`out var`)、`ToString`、`double` の誤差と `decimal` の使い分け |

## 2. `control-flow` 制御フローと構造化
| No | slug | タイトル | 扱う内容 |
|---|---|---|---|
| 01 | `01-if` | 条件分岐 if | `if` / `else if` / `else`、ブロックとインデント、条件演算子 `?:`、条件の組み立て方 |
| 02 | `02-switch` | switch 文と switch 式 | `switch` 文(`case`・`break`・`default`)、複数ラベル、switch 式の基本(`_`、`when`)、使い分け |
| 03 | `03-loops` | 繰り返し | `while`、`do-while`、`for`、`break` と `continue`、無限ループの避け方、入れ子のループ |
| 04 | `04-arrays` | 配列 | 宣言と初期化、要素アクセスと範囲外例外、`Length`、`foreach`、末尾からの添字 `^1` と範囲 `..`、多次元配列とジャグ配列、`Array.Sort` など |
| 05 | `05-collections` | コレクション | `List<T>`(追加・削除・検索)、`Dictionary<TKey, TValue>`(`TryGetValue`)、`HashSet<T>`、`Queue<T>`・`Stack<T>` の紹介、コレクション式 `[1, 2, 3]` とスプレッド `..` |
| 06 | `06-methods` | メソッド | 定義と呼び出し、引数と戻り値、`void`、オーバーロード、省略可能な引数・名前付き引数、`params`、式形式 `=>`、ローカル関数、再帰 |
| 07 | `07-exceptions` | 例外処理 | 例外とは、`try` / `catch` / `finally`、例外の種類で分ける、`when` フィルター、`throw` と再スロー、独自の例外クラス、例外を使うべき場面と使わない場面(`TryParse` との対比) |

## 3. `oop` オブジェクト指向
| No | slug | タイトル | 扱う内容 |
|---|---|---|---|
| 01 | `01-classes` | クラスとオブジェクト | オブジェクト指向の考え方、クラスの定義、フィールドとメソッド、`new` とインスタンス、参照であること、`ToString` の上書き(先取りで軽く) |
| 02 | `02-constructors` | コンストラクター | コンストラクター、`this`、オーバーロードと `this(...)` 連鎖、オブジェクト初期化子、プライマリコンストラクター |
| 03 | `03-properties` | カプセル化とプロパティ | アクセス修飾子(`public` `private` `internal` `protected`)、プロパティ(get / set)、自動実装、`init`、`required`、`field` キーワード(C# 14)、計算プロパティ |
| 04 | `04-static` | 静的メンバー | `static` フィールド・メソッド・プロパティ、`static` クラス、インスタンスメンバーとの違い、`Math` などの例 |
| 05 | `05-inheritance` | 継承 | 基底クラスと派生クラス、`base`、コンストラクターの呼ばれ方、`protected`、`sealed`、すべての型の基底 `object` |
| 06 | `06-polymorphism` | 多態性と抽象クラス | `virtual` / `override`、`new` による隠蔽との違い、`abstract` クラスとメソッド、型の判定とキャスト(`is`、`as`、型パターン) |
| 07 | `07-interfaces` | インターフェース | 定義と実装、複数のインターフェース、インターフェース型の変数、既定の実装、よく使うもの(`IComparable<T>`、`IEnumerable<T>`、`IDisposable` の予告)、抽象クラスとの使い分け |
| 08 | `08-generics` | ジェネリック | なぜ必要か、ジェネリッククラスとジェネリックメソッド、型推論、制約(`where T : ...`)、標準ライブラリの例 |
| 09 | `09-namespaces` | 名前空間と複数ファイル | `namespace`(ファイルスコープ)、`using`・`global using`・別名、プロジェクトに複数ファイルを置く、`partial` の紹介 |

## 4. `types` 型をもっと知る
| No | slug | タイトル | 扱う内容 |
|---|---|---|---|
| 01 | `01-value-and-reference` | 値型と参照型 | 代入でコピーされるもの、構造体 `struct`、`readonly struct`、メソッドへの渡し方(`ref`・`out`・`in`)、既定値 `default` |
| 02 | `02-enums` | 列挙型 | `enum` の定義、数値との変換、`switch` との組み合わせ、`[Flags]` とビット演算、`Enum.Parse` / `TryParse` |
| 03 | `03-nullable` | null の扱い | `null` とは、null 許容値型 `int?`、null 許容参照型と警告、`?.`、`??`、`??=`、`!` の意味と注意、`is null` |
| 04 | `04-tuples` | タプルと分解 | タプル `(int, string)`、名前付き要素、複数の値を返すメソッド、分解 `var (a, b) = ...`、`Deconstruct`、値の入れ替え |
| 05 | `05-records` | レコード | `record class` / `record struct`、位置指定の構文、値による等値性、`with` 式、`ToString` の自動生成、クラスとの使い分け |
| 06 | `06-pattern-matching` | パターンマッチング | 型パターン、定数・関係・論理パターン(`and` `or` `not`)、プロパティパターン、位置パターン、リストパターン、switch 式との組み合わせ |
| 07 | `07-equality-and-operators` | 等値性と演算子の定義 | `==` と `Equals`、`GetHashCode`、`IEquatable<T>`、演算子のオーバーロード、インデクサー |

## 5. `functional-and-linq` 関数とデータ処理
| No | slug | タイトル | 扱う内容 |
|---|---|---|---|
| 01 | `01-delegates-and-lambdas` | デリゲートとラムダ式 | 関数を値として扱う、`Func<>`・`Action<>`、ラムダ式、変数のキャプチャ(ループ変数の注意を含む)、メソッドグループ |
| 02 | `02-events` | イベント | `event` と `EventHandler<T>`、購読と解除、イベントを発生させる側の書き方、`?.Invoke` |
| 03 | `03-extension-methods` | 拡張メソッド | 静的クラスの `this` 引数、既存の型に機能を足す、C# 14 の `extension` ブロック(拡張プロパティ)、乱用の注意 |
| 04 | `04-iterators` | イテレーター | `IEnumerable<T>` と `foreach` の仕組み、`yield return` / `yield break`、遅延評価、無限シーケンス |
| 05 | `05-linq-basics` | LINQ の基本 | `Where`・`Select`・`OrderBy`/`ThenBy`・`First`/`FirstOrDefault`・`Any`/`All`・`Count`・`Sum`/`Average`/`Max`・`ToList`/`ToArray`・`Distinct`・`Take`/`Skip` |
| 06 | `06-linq-advanced` | LINQ を使いこなす | `GroupBy`、`ToDictionary`、`Join`、`SelectMany`、`Zip`・`Chunk`、クエリ式の書き方、遅延評価で起きる落とし穴(複数回列挙など) |

## 6. `async-and-resources` 非同期処理とリソース管理
| No | slug | タイトル | 扱う内容 |
|---|---|---|---|
| 01 | `01-dispose-and-using` | リソースの破棄 | ガベージコレクションの概要、GC が面倒を見ないもの、`IDisposable`、`using` 文と `using` 宣言、`Dispose` の実装の基本 |
| 02 | `02-async-await` | 非同期処理 async/await | なぜ非同期か、`Task` と `Task<T>`、`async` / `await`、例外の伝わり方、`Task.WhenAll` / `WhenAny`、`async void` を避ける、`.Result` / `.Wait()` の危険 |
| 03 | `03-async-streams-and-cancellation` | 非同期ストリームとキャンセル | `IAsyncEnumerable<T>` と `await foreach`、`CancellationToken` と `CancellationTokenSource`、タイムアウト |

## 第2期以降(Issue で管理)
- `reference`: C# のバージョン別の新機能、キーワード一覧、用語集、逆引き
- `advanced`: `Span<T>` と性能、リフレクションと属性、ソースジェネレーター、`unsafe` と相互運用、スレッドと同期、変更できないコレクションと文字・日時、HttpClient と JSON、await の仕組み、並行処理の道具、式ツリーと dynamic、プロジェクトの組み立て、メモリの片付け
- `practice`: 小さなアプリを作る総合演習(じゃんけん、ToDo 管理、家計簿の集計など)
- 他言語経験者向けの早見表(Java / Python / JavaScript / C++)

## 目的別の実習

新しい実習は、基礎を学んだあとに必要な分野から選べます。サイト内の学習順・用語・復習先は [単元データ](../src/data/workshops.mjs) を共用します。

| 取り組みたいこと | 学習パス | 回数 | 最後に確かめること |
| --- | --- | ---: | --- |
| 探す手間を減らす | [アルゴリズム](../src/content/docs/algorithms/index.mdx) | 12 | 相手の次の手を考えて選ぶ |
| 文字やデータを扱う土台を知る | [コンピューターのしくみ](../src/content/docs/systems/index.mdx) | 7 | 分かれて届くデータや通信の違いを追う |
| 記録を取り出して直す | [データベース](../src/content/docs/database/index.mdx) | 7 | 記録を移し、結果が合うかを照らし合わせる |
| 注文画面を作る | [Web アプリ](../src/content/docs/web-apps/index.mdx) | 8 | 二重送信を防ぎ、変更を配った後も確かめる |
| 使う人の希望を形にする | [設計とテスト](../src/content/docs/design-lab/index.mdx) | 8 | 予約や取消の状態をテストで確かめる |
| 画面の中で物を動かす | [図形と座標](../src/content/docs/geometry/index.mdx) | 7 | カメラから見た位置を計算する |
| Unity のずれを直す | [Unity の実習](../src/content/docs/unity-studio/index.mdx) | 8 | どの処理で時間がかかったかを探す |
| センサーの記録から判断する | [センサーと機械学習](../src/content/docs/simulation/index.mdx) | 7 | 予測が外れた条件を確かめる |
| 複数人で展示を操作する | [共有空間](../src/content/docs/shared-worlds/index.mdx) | 6 | 途中から加わった人の状態をそろえる |

C# の実行はブラウザ内で完結します。ネットワーク、Unity の画面、データベース、センサーや推論機器を扱う回は、模型で確かめられることと、実際の環境で確かめることを分けます。
