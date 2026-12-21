# C# 第2期 仕様(Issue #1)

第1期(`docs/CURRICULUM.md` の 6 つのラーニングパスと C# 入門コース)の続き。対象は C# 14 / .NET 10。
文章・例・問題はすべて新規に書く(`docs/SPEC.md` の著作権方針)。書き方は `docs/STYLE.md`・`docs/UIUX.md`・`docs/NAV.md` に従う。特に次の 3 つ:
- 専門用語を専門用語で説明しない。日常の言葉・たとえ・具体例で言い換える。
- 未習の概念で教えない(キセリョフ式)。そのページまでに学んだことだけで説明・例・演習を組む。
- 認知負荷を上げない。一度に新しいことは 1 つ。補助は必要なときだけ出す。

## 全体の構成と順番
| 区分 | slug | 種類 | 進捗と知識マップ | 置く順番 |
|---|---|---|---|---|
| リファレンス | `reference` | 調べるためのページ(学習パスではない) | 対象外 | サイドバーの「用語集」の近く |
| 総合演習 | `practice` | 学習パス | 対象 | `async-and-resources` の次 |
| 発展 | `advanced` | 学習パス | 対象 | `practice` の次 |

PR は 3 つに分ける(影響の小さい順): ① `reference` ② `practice` ③ `advanced`。

## ① リファレンス `reference`
「授業」ではなく「辞書」。上から順に読む前提にしない。
- 概念の先取りチェック(`check-concepts`)の対象外にする。そのかわり、各項目に「学ぶページ」へのリンクを付け、説明は 1〜2 文に抑える。詳しい説明はリンク先に任せる。
- TL;DR は付ける。`module` の frontmatter(所要時間・目標)は付けない。
- 既存の `/glossary/`(用語集)はそのまま残し、リファレンスの目次からリンクする。

| slug | タイトル | 内容 |
|---|---|---|
| `index` | リファレンス | このセクションの使い方、各ページへの案内、用語集へのリンク |
| `csharp-versions` | C# のバージョンと新機能 | C# 1.0〜14 と .NET の対応。各版の主な新機能を 1 行ずつ(例 1 行つき)、このサイトで学ぶページへのリンク。C# 12〜14 は少し詳しく |
| `keywords` | キーワード一覧 | 予約語と文脈キーワードの表(キーワード・ひとことで言うと・短い例・学ぶページ)。用途別にグループ分けし、あいうえお順の索引も付ける |
| `howto` | 逆引き | 「〜したい」→ 書き方 → 学ぶページ。文字列・数値・コレクション・ファイル・日付・例外・非同期など、よくある 40 項目以上 |
| `from-python` | Python 経験者向け早見表 | 同じことをする書き方の対応表、つまずきやすい違い(型を書く、`{}` とインデント、整数の割り算、null、文字列の不変性、LINQ と内包表記など) |
| `from-javascript` | JavaScript / TypeScript 経験者向け早見表 | 同上(`==` と `===`、`undefined` がない、数値型が複数ある、`async`/`await` と Promise の違い、クラス、モジュールと名前空間など) |
| `from-java` | Java 経験者向け早見表 | 同上(プロパティ、`struct`、`var`、例外のチェックがない、ジェネリックが実行時も残る、LINQ と Stream、`using` と try-with-resources など) |
| `from-cpp` | C++ 経験者向け早見表 | 同上(ガベージコレクション、参照型と値型、ポインターは `unsafe` の中だけ、ヘッダーがない、テンプレートとジェネリックの違い、RAII と `using`/`IDisposable` など) |

早見表は、表を主役にする(左に元の言語、右に C#)。コード片は短く。各行から学ぶページへリンクする。
ブラウザで動かせる C# の例は `<Run>` を使ってよい(`code/reference/...` に置き、`npm run verify` を通す)。

## ② 総合演習 `practice`
第1期で学んだことだけで、小さなアプリを 1 つずつ完成させる。新しい文法は教えない(出てきたら、学んだページへのリンクで復習させる)。
各アプリは 1 ページに「完成形の紹介 → 段階 1〜N → 仕上げ → 振り返り」。各段階は C# 入門コースの課題と同じ `<Problem>`(tests.json の自動チェック)を使い、前の段階の解答例を次の段階の出発点にする。1 アプリ 4〜6 段階。

| No | slug | タイトル | 使う主な知識 |
|---|---|---|---|
| 01 | `01-janken` | じゃんけんゲーム | 入力と出力、`switch` 式、列挙型、`Random`(種を固定してテストできるようにする)、繰り返し、勝敗の集計 |
| 02 | `02-todo` | ToDo リスト | クラスまたは record、`List<T>`、コマンドの解釈(`Split`)、例外と `TryParse`、ファイルへの保存と読み込み(JSON) |
| 03 | `03-kakeibo` | 家計簿の集計 | CSV を読む、`decimal`、LINQ(`GroupBy`・`Sum`・`OrderBy`)、書式付きの表示、入力の検証 |

`module` の frontmatter と TL;DR を付ける。知識マップと進捗の対象にする。

## ③ 発展 `advanced`
第1期を終えた人向け。どのページも「なぜ必要か(困る場面)→ 最小の例 → 実用の例 → 気をつけること」の順。

| No | slug | タイトル | 扱う内容 |
|---|---|---|---|
| 01 | `01-span` | Span<T> と性能 | 配列のコピーを減らすとは何か、`Span<T>`・`ReadOnlySpan<T>`・`stackalloc`・`Memory<T>`、文字列の切り出しを速くする、`ref struct` の制約、計測のしかた(`Stopwatch`) |
| 02 | `02-reflection-and-attributes` | リフレクションと属性 | 型の情報を実行中に調べる(`typeof`・`GetType`・`GetProperties`)、属性の定義と読み取り、使いどころ(シリアライズ、テスト)と遅さ・トリミングの注意 |
| 03 | `03-source-generators` | ソースジェネレーター | コンパイル時にコードを作る考え方、標準で使えるもの(`[GeneratedRegex]`、`System.Text.Json` のソース生成、`[LibraryImport]`)、自作の流れ(インクリメンタルジェネレーターの最小例) |
| 04 | `04-unsafe-and-interop` | unsafe と相互運用 | ポインター、`fixed`、`unsafe` を使う場面と危険、ネイティブ関数を呼ぶ(`[LibraryImport]`/`[DllImport]`)、`Marshal` の紹介 |
| 05 | `05-threads-and-sync` | スレッドと同期 | スレッドとは、`Task.Run` と `Parallel.For`、データ競合の例、`lock`(C# 13 の `Lock` 型)、`Interlocked`、`ConcurrentDictionary`、デッドロック |
| 06 | `06-immutable-text-and-time` | 変更できないコレクションと文字・日時 | `ImmutableList<T>`・`ImmutableArray<T>`・`ImmutableDictionary`、`FrozenDictionary`・`FrozenSet`、`StringBuilder`、`StringComparison`、`DateOnly`・`TimeOnly`・`TimeSpan`・`DateTimeOffset` |
| 07 | `07-http-and-json` | HttpClient と JSON | `HttpClient` の使い回し、状態コード、失敗・時間切れ・取りやめ、`JsonSerializer` とオプション、欠けた項目と null |
| 08 | `08-how-await-works` | await の仕組み | 続きの覚え方(状態の表、`GetAwaiter`)、`SynchronizationContext` と `ConfigureAwait`、`AsyncLocal` と `ExecutionContext`、`ValueTask` の使いどころと約束 |
| 09 | `09-concurrency-tools` | 並行処理の道具 | `SemaphoreSlim`、`Channel<T>` の容量と完了、`ThreadPool`、`Parallel.ForEachAsync`、PLINQ の向く場面と向かない場面 |
| 10 | `10-expressions-and-dynamic` | 式ツリーと dynamic | `Expression<Func<...>>` と `Compile`、式ツリーを読む・組み立てる、`IQueryable<T>` と `IEnumerable<T>` の `Where`、訳せない書き方(O/R ミスマッチ)、`dynamic` と DLR、`ExpandoObject` |
| 11 | `11-project-structure` | プロジェクトの組み立て | クラスライブラリとプロジェクト参照、`.sln` と `.slnx`(扱える道具の版)、`InternalsVisibleTo` と強い名前、`TargetFramework` と `LangVersion`(上げても部品は増えない)、`#if`・`#define`・`#region`・`#pragma warning`、XML ドキュメントコメント |
| 12 | `12-memory-cleanup` | メモリの片付け | GC の世代と LOH(目安と例外)、ファイナライザーが動く時期、`Dispose(bool)` の型、`WeakReference<T>`、`[StructLayout]`、ボックス化とその避け方 |

ブラウザ実行の制約: ブラウザのランナーは 1 スレッドで、`unsafe` も使えない。
- 動かせない例(本当のスレッド並列、`unsafe`、ネイティブ呼び出し、ソースジェネレーターの自作)は、ふつうのコードブロックで載せる。そのうえで、ローカルで動かす手順と、実行したときの出力例を示す。そのコードも `code/advanced/...` に置き、`npm run verify` で実行して確かめる(プロジェクト設定が必要なものは、その設定ごと置く)。
- ブラウザで動かせる例は `<Run>`・`<Exercise>` を使う。

`module` の frontmatter と TL;DR を付ける。知識マップと進捗の対象にする。

## 共通の完了条件
- `npm test`、`npm run check`、`node tools/check-concepts.mjs --strict`、`npm run verify`、`npm run build`、`npm run check:anchors`、`npm run verify:browser`、`npm run verify:progress`、`npm run verify:nav` が通る。
- 新しい概念は `src/data/concepts.mjs` に登録し、おさらい文(`src/data/concept-recaps.mjs`)も書く。
- 各ページの参照先に Microsoft Learn の該当ページを付ける。
