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

## 3つのコース

今ある学習パスを、まるごと順に並べた3つのコースです。教材は足しません。この表が正本で、データは [コースの一覧](../src/data/tiers.mjs) にあります。設計と判断は Issue #128 に記録しています。

- 鍵は掛けません。「前提」は案内に使うだけです。
- 1つの学習パスは、1つのコースにだけ入ります。並びはサイドバーの順のままです。
- 学習パスの段の回は、読む順番の一覧(`buildProgressColumns`)から取ります。回の名前をここで二重に持ちません。
- **修了**は、そのコースの全ての回が「完了」になったときです。サイドバーの ✓ と同じ数え方(`cslearn:v1` の `modules`)で、知識チェックの正解は求めません。
- 修了の印は保存しません。開くたびに数え直します。回が増えたときは修了の表示が消え、追加された回を完了すると、再び修了になります。記録は消えません。
- 入口ページは `/associate/`・`/professional/`・`/expert/` です。道のりの図、進み具合の棒と「続きから」、段の地図(`PathLessonMap` の `tier`)、修了の決まりを並べます。棒と「続きから」は `TierStatus` が出します。
- `npm run check:tiers` が、パスと借りた講義が実在すること、借りるのが講義か学習パスの回(課題ではない)であること、段どうしが重ならないこと、3コースを順につないだ並びで先取りが 0 件であることを確かめます。Unity 版の3つの検査は下の節にあります。

### アソシエイトコース(44 回・約 28 時間)

対象はプログラミングや C# が初めての人です。前提はありません。入力を受け取り、クラス・LINQ・ファイルを使った小さなアプリ(じゃんけん、ToDo、家計簿)を一人で作れるようになります。

| 段 | 中身 | 回 | 分 |
| --- | --- | ---: | ---: |
| 1 | `get-started` はじめての C# | 7 | 220 |
| 2 | `control-flow` 制御フローと構造化 | 7 | 235 |
| 3 | `oop` オブジェクト指向 | 9 | 350 |
| 4 | `types` 型をもっと知る | 7 | 290 |
| 5 | `functional-and-linq` 関数とデータ処理 | 6 | 228 |
| 6 | `async-and-resources` 非同期処理とリソース管理 | 3 | 120 |
| 7 | 道具の回: `course/week4`・`course/week6` の講義だけ | 2 | 60 |
| 8 | `practice` 総合演習 | 3 | 190 |

### プロフェッショナルコース(42 回・約 29 時間)

前提はアソシエイトコースです。探し方と手数を比べて選び、記録をデータベースに残し、通信の失敗に備え、要望をテストできる約束に直して設計できるようになります。全ての回がブラウザで完結します。

| 段 | 中身 | 回 | 分 |
| --- | --- | ---: | ---: |
| 1 | `algorithms` アルゴリズムとデータ構造 | 12 | 515 |
| 2 | `systems` コンピューターのしくみ | 7 | 350 |
| 3 | `database` データベースと SQL | 7 | 260 |
| 4 | `web-apps` Web アプリのしくみ | 8 | 295 |
| 5 | `design-lab` 要望から設計する実習 | 8 | 310 |

### エキスパートコース(25 回・約 24 時間)

前提はプロフェッショナルコースと、手元の .NET SDK と Git Bash です。コピーを減らす、同時に進む処理を整える、メモリの片付けを選ぶ、といった判断を仕組みから説明できるようになります。シェル・デバッグ・Git・配布・品質の道具も使います。

| 段 | 中身 | 回 | 分 |
| --- | --- | ---: | ---: |
| 1 | 準備: `course/week7` 正規表現の講義 | 1 | 30 |
| 2 | `advanced` 発展 | 12 | 595 |
| 3 | `missing-semester` シェルとコマンドライン | 12 | 790 |

### コースに入れないもの

| 教材 | 理由 |
| --- | --- |
| 入門コースの残り(講義・課題・最終課題) | アソシエイトと同じ範囲の別の道。二重に課さない |
| `geometry`・`shared-worlds` | ゲーム向けの教材で、3コースのゴールから外れる。どちらもブラウザで試せて、Unity は要らない。任意の教材として残す |
| `game-patterns` | 本編は小さなコンソールのゲームで、ブラウザで試せる。各回最後の「Unity で使う」の節だけが Unity Basics を読んだ人向け(まだなら飛ばしてよい)。任意の教材として残す |
| `unity-studio` | Unity Basics を終えた人向け。Unity 固有の動きは手元の Unity で確かめる。任意の教材として残す |
| Unity の 15 シリーズ | Unity 6 と Unity Hub が要る。下の「Unity 版の3つのコース(任意)」にまとめる |
| `simulation` | 3コースのゴールから外れる。任意の教材として残す |
| 毎日5問、リファレンス | 練習と辞書。修了には数えない |

## Unity 版の3つのコース(任意)

Unity の 15 シリーズ・150 回を、サイドバーの順のまま Object Management の後と Tower Defense の後で切った3つのコースです。教材は足しません。データは C# の3コースと同じ [コースの一覧](../src/data/tiers.mjs) に `family: 'unity'` で置き、設計は Issue #128 の追補「Unity 版の3コース(任意)」にあります。

- 任意のコースです。C# の3コースの修了には数えません。6つのコースでページは重ならないので、C# の修了と Unity の修了は互いに影響しません。
- 前提は3つとも C# アソシエイトコースです。データでは Unity アソシエイトが C# アソシエイトを、その先が1つ前の Unity のコースを `requires` で指します。鍵は掛けません。
- 修了の数え方は C# の3コースと同じです(`cslearn:v1` の `modules`)。新しい保存はありません。
- 1つのシリーズは、1つの段にまるごと入ります。15 シリーズが、どれか1つの段に入ります。
- 画面での見せ方(Issue #128 の PR 5)。言葉は「任意」で統一し、「オプショナル」「選択」は使いません。
  - 入口ページは `/unity-associate/`・`/unity-professional/`・`/unity-expert/` です。C# の入口と同じ型で、題のすぐ下に「任意のコースです。C# の3コースの修了には数えません。」を出します。道のりの図は C# と Unity の2列で、Unity の列は C# アソシエイトの次の行から始まります。段の地図のカードは `/unity/` のシリーズ地図と同じ見た目(シリーズの最後に作る物の写真と説明)で、回の箇条書きは出しません。各回の `level` も出しません。
  - サイドバーの「3つのコース」では、C# の3つの下に、閉じた小グループ「Unity 版(任意)」を置きます。
  - トップでは、C# の3枚のカードの下に細い帯「Unity 版(任意)」と3つのリンクを置きます。どの回も完了していないコースは「30 回・約 41 時間」のように大きさを、1回でも完了したら「n / 30 回」を出します。C# のカード・進み具合の表・「続きから」・毎日5問は変えません。
  - C# アソシエイトの入口の「前提とほかの教材」に1行、`/unity/` の冒頭に「3段で進む」への1行と3つのリンクを置きます。Unity アソシエイトの入口には `geometry`・`game-patterns`、Unity プロフェッショナルの入口には `unity-studio` を「あわせて読む」として1行ずつ置きます。
  - 3つの Unity 入口の「前提とほかの教材」は、使う C# の大半が C# アソシエイトの範囲で、`check:tiers` の許可一覧の概念(どれも `advanced` で学ぶ)だけはそうでないと書きます。概念ごとに、平易な言い換え・使う回・「先に読む」の発展の回を1項目ずつ並べ、その上に「C# アソシエイトコース」「C# の発展」からそのコースへ向かう小さな図を置きます。許可一覧を変えたら、この3ページも合わせて直します(`npm run check:tiers -- --json` の `allowed[].tiers` と `pageIds` に、概念を使うコースと回が出ます)。
  - 入口の「前提とほかの教材」と `/unity/` の冒頭の1行は `.tier-links` で包み、文中のリンクを1つずつ 48px 以上の押せる場所にします。負のマージンは使わず、行の方を広げます。
  - 各シリーズの最後の回(最後のシリーズの最後の回を除く 14 回)の「ここまでの整理」に、「Unity アソシエイトコースの次: Movement「…」」のような1行を出します。シリーズの名前は、シリーズの概要ページの題から「シリーズ（概要）」を除いたものです。
- `npm run check:tiers` が、次の3つも確かめます。
  - 3つのコースを順につないだ 150 回が、Unity の読む順(`buildProgressColumns` の Unity の列)と同じであること。Unity の列に回があるのに Unity 版のコースが1つもないときも止まります。
  - Unity の回がコードで使う概念は、次のどれかであること。どれでもなければ止まります。
    - Unity の列で、その回かそれより前に学ぶ。学習パスでも学ぶ概念(例: `game-patterns` で学ぶ FixedUpdate)も、Unity の回では Unity の列の順で数えます。
    - C# アソシエイトで学ぶ。
    - `tools/check-tiers.mjs` の一覧(`unityCsharpAllowlist`)にある。一覧は理由つきで、今は 8 概念・延べ 76 回です。
  - 3つのコースの `requires` をたどった先の C# のコースが、C# アソシエイトだけであること(`unityCsharpBase`)。`requires` を書き換えても、学んだとみなす C# の範囲は広がりません。
- `npm run check:concepts -- --strict` も、Unity の回では、Unity の列でも学ぶ概念を Unity の列の順で数えます。学習パスだけで学ぶ C# の概念は既習とみなし、上の `check:tiers` が C# アソシエイトと一覧で確かめます。

### Unity アソシエイトコース(30 回・約 41 時間)

対象は C# アソシエイトコースを終え、Unity 6 と Unity Hub を用意できる人です。物を置いてスクリプトで動かし、球を操作し、作った物を保存して場面を切り替えられるようになります。

| 段 | 中身 | 回 | 分 |
| --- | --- | ---: | ---: |
| 1 | `unity/basics` Basics | 7 | 470 |
| 2 | `unity/movement` Movement | 11 | 865 |
| 3 | `unity/object-management` Object Management | 12 | 1100 |

### Unity プロフェッショナルコース(36 回・約 59 時間)

前提は Unity アソシエイトコースです。形と模様をコードで作り、遊べる小さなゲームを1本ずつ仕上げられるようになります。

| 段 | 中身 | 回 | 分 |
| --- | --- | ---: | ---: |
| 1 | `unity/procedural-meshes` Procedural Meshes | 10 | 825 |
| 2 | `unity/pseudorandom-noise` 疑似乱数ノイズ | 7 | 605 |
| 3 | `unity/pseudorandom-surfaces` 疑似乱数サーフェス | 6 | 610 |
| 4 | `unity/prototypes` Prototypes | 7 | 785 |
| 5 | `unity/tower-defense` Tower Defense | 6 | 730 |

### Unity エキスパートコース(84 回・約 177 時間)

前提は Unity プロフェッショナルコースです。画面を描く手順を自分のコードで組み、六角形の地図のゲームを最後まで育てられるようになります。Custom SRP だけは別のテンプレート(3D Built-In)で始めます。

| 段 | 中身 | 回 | 分 |
| --- | --- | ---: | ---: |
| 1 | `unity/flow` Flow | 4 | 440 |
| 2 | `unity/custom-srp` Custom SRP | 17 | 2745 |
| 3 | `unity/hex-map` Hex Map | 27 | 4220 |
| 4 | `unity/mesh-basics` Mesh Basics | 4 | 350 |
| 5 | `unity/marching-squares` Marching Squares | 5 | 490 |
| 6 | `unity/rendering` Rendering | 20 | 1780 |
| 7 | `unity/advanced-rendering` Advanced Rendering | 7 | 565 |
