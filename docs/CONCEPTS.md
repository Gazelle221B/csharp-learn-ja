# 概念の対応表

この表は `src/data/concepts.mjs` から生成します。更新後は `node tools/check-concepts.mjs --write-doc` を実行してください。

本文で概念の働きや書き方を説明する最初のページを載せています。コースは独立した順番で読みます。Unity のトラブルを解く実習は Unity Basics 修了を前提とし、そちらの教授回も参照します。総合演習と発展ではコース第4週の Random と JSON、第6週のファイル入出力も使います。ソースジェネレーターでは第7週の正規表現も使います。Unity は学習パスの概念を修得済みとして進みます。ただし、Unity の回でも学ぶ概念(`FixedUpdate` など)は、Unity の読む順で確かめます。

教材の検査は `npm run check:concepts` で実行します。`-- --json` を付けると JSON で出力します。`-- --strict` を付けると、コードに先取りまたは学ぶページが未設定の概念がある場合に終了コード 1 を返します。本文の用語は目視確認の候補です。

## 学習パス

| ページ | このページで初めて学ぶ概念 |
| --- | --- |
| [はじめての C#](../src/content/docs/get-started/index.mdx) | — |
| [C# と .NET](../src/content/docs/get-started/01-what-is-csharp.mdx) | .NET・ランタイム・SDK、コンパイルと実行・文とセミコロン・文字列リテラル、Console.WriteLine、Console.ReadLine と標準入力 |
| [開発環境を用意する](../src/content/docs/get-started/02-setup.mdx) | コンソールプロジェクトと dotnet run |
| [はじめてのプログラム](../src/content/docs/get-started/03-hello-world.mdx) | Console.Write、トップレベルステートメントと Main、文字列の連結、null と値がない状態、null 許容参照型 string? |
| [変数と型](../src/content/docs/get-started/04-variables-and-types.mdx) | 変数の宣言と代入、数値型 int・long・float・double・decimal、bool と true・false、char と文字リテラル、数値リテラルの接尾辞・基数・桁区切り、var による型推論、const 定数、変数のスコープ |
| [文字列](../src/content/docs/get-started/05-strings.mdx) | 文字列補間、数値の書式指定とカルチャ、逐語的文字列とエスケープ、生文字列リテラル、プロパティの読み取りと Length、文字列の Trim・Replace、文字列の検索・切り出し・大文字小文字の変換・不変性、文字列の Split、string.Join |
| [演算子](../src/content/docs/get-started/06-operators.mdx) | 算術演算と整数の割り算・剰余、比較演算子、論理演算子と短絡評価、複合代入、インクリメント・デクリメント |
| [型変換](../src/content/docs/get-started/07-type-conversion.mdx) | 暗黙の型変換と明示的キャスト、桁あふれと checked・unchecked、数値型の Parse、数値型の TryParse、out で受け取る結果、ToString で文字列にする、Math.Round と丸め方 |
| [制御フローと構造化](../src/content/docs/control-flow/index.mdx) | — |
| [条件分岐 if](../src/content/docs/control-flow/01-if.mdx) | if・else による条件分岐、条件演算子 ?: |
| [switch 文と switch 式](../src/content/docs/control-flow/02-switch.mdx) | switch 文・case・default、switch 式、break で抜ける |
| [繰り返し](../src/content/docs/control-flow/03-loops.mdx) | while・do-while・for・continue |
| [配列](../src/content/docs/control-flow/04-arrays.mdx) | 配列・要素・添字、foreach、末尾からの添字・範囲・Array.Sort など、コレクション式、参照型の代入とコピー、参照された変数を書き換える ref |
| [コレクション](../src/content/docs/control-flow/05-collections.mdx) | List<T> とコレクション、Dictionary<TKey, TValue>、辞書の TryGetValue、HashSet<T>・Queue<T>・Stack<T>、コレクション式のスプレッド |
| [メソッド](../src/content/docs/control-flow/06-methods.mdx) | メソッドの定義・引数・戻り値・ローカル関数、void の戻り値なし、名前付き引数と省略可能な引数、オーバーロードと可変個数の引数 params、式形式のメソッドとメンバー、再帰、static メンバー・static クラス |
| [例外処理](../src/content/docs/control-flow/07-exceptions.mdx) | 例外と try・catch、finally と例外フィルター when、throw と再スロー、GetType で実際の型を調べる |
| [オブジェクト指向](../src/content/docs/oop/index.mdx) | — |
| [クラスとオブジェクト](../src/content/docs/oop/01-classes.mdx) | クラス宣言・フィールド・インスタンス、public による公開 |
| [コンストラクター](../src/content/docs/oop/02-constructors.mdx) | コンストラクターと new、this とコンストラクターの連鎖、オブジェクト初期化子、プライマリコンストラクターと readonly フィールド |
| [カプセル化とプロパティ](../src/content/docs/oop/03-properties.mdx) | private・internal とカプセル化、protected と継承先からのアクセス、プロパティの定義・get・set、プロパティの init・required・field、Math.Clamp |
| [静的メンバー](../src/content/docs/oop/04-static.mdx) | Math の基本操作 |
| [継承](../src/content/docs/oop/05-inheritance.mdx) | 継承・基底クラス・base、sealed と共通の基底型 object |
| [多態性と抽象クラス](../src/content/docs/oop/06-polymorphism.mdx) | virtual・override・多態性、抽象クラスと abstract、is・as による型の判定と変換 |
| [インターフェース](../src/content/docs/oop/07-interfaces.mdx) | インターフェース、IEnumerable<T> と列挙 |
| [ジェネリック](../src/content/docs/oop/08-generics.mdx) | ジェネリックの定義と型パラメーター、where による型制約、型パラメーターの out・in(共変性・反変性)、typeof と型情報 |
| [名前空間と複数ファイル](../src/content/docs/oop/09-namespaces.mdx) | 名前空間・namespace・using ディレクティブ、using static と using の別名、partial クラス |
| [型をもっと知る](../src/content/docs/types/index.mdx) | — |
| [値型と参照型](../src/content/docs/types/01-value-and-reference.mdx) | 構造体 struct・readonly struct、readonly メンバーと防御的コピー、型の既定値を得る default |
| [列挙型](../src/content/docs/types/02-enums.mdx) | 列挙型 enum、Flags 属性とビット演算、Enum.Parse・TryParse |
| [null の扱い](../src/content/docs/types/03-nullable.mdx) | null 許容値型 int? など、null 合体演算子 ??、null 条件アクセス ?.・合体代入 ??=・免除 !、null でない条件を伝える NotNullWhen |
| [タプルと分解](../src/content/docs/types/04-tuples.mdx) | タプルと分解 |
| [レコード](../src/content/docs/types/05-records.mdx) | レコードと with 式 |
| [パターンマッチング](../src/content/docs/types/06-pattern-matching.mdx) | パターンマッチング |
| [等値性と演算子の定義](../src/content/docs/types/07-equality-and-operators.mdx) | 等値性・Equals・GetHashCode、演算子のオーバーロードとインデクサー、Generic Math と static abstract、地域設定によらない書式 FormattableString.Invariant |
| [関数とデータ処理](../src/content/docs/functional-and-linq/index.mdx) | — |
| [デリゲートとラムダ式](../src/content/docs/functional-and-linq/01-delegates-and-lambdas.mdx) | デリゲート・Func・Action、ラムダ式、ラムダ式のキャプチャとメソッドグループ |
| [イベント](../src/content/docs/functional-and-linq/02-events.mdx) | イベント・購読・EventHandler |
| [拡張メソッド](../src/content/docs/functional-and-linq/03-extension-methods.mdx) | 拡張メソッドと extension ブロック |
| [イテレーター](../src/content/docs/functional-and-linq/04-iterators.mdx) | yield return・yield break、遅延評価 |
| [LINQ の基本](../src/content/docs/functional-and-linq/05-linq-basics.mdx) | LINQ の抽出・射影・ソート・集計 |
| [LINQ を使いこなす](../src/content/docs/functional-and-linq/06-linq-advanced.mdx) | LINQ のグループ化・結合・クエリ式、匿名型 new { ... } |
| [非同期処理とリソース管理](../src/content/docs/async-and-resources/index.mdx) | — |
| [リソースの破棄](../src/content/docs/async-and-resources/01-dispose-and-using.mdx) | ガベージコレクション、IDisposable と Dispose、リソースを片付ける using 文、リソースを片付ける using 宣言 |
| [非同期処理 async/await](../src/content/docs/async-and-resources/02-async-await.mdx) | 非同期処理 async・await・Task、Task.WhenAll・WhenAny |
| [非同期ストリームとキャンセル](../src/content/docs/async-and-resources/03-async-streams-and-cancellation.mdx) | 非同期ストリーム・await foreach・await using、CancellationToken とキャンセル |
| [総合演習](../src/content/docs/practice/index.mdx) | — |
| [じゃんけんゲーム](../src/content/docs/practice/01-janken.mdx) | — |
| [ToDo リスト](../src/content/docs/practice/02-todo.mdx) | — |
| [家計簿の集計](../src/content/docs/practice/03-kakeibo.mdx) | — |
| [発展](../src/content/docs/advanced/index.mdx) | — |
| [Span<T> と性能](../src/content/docs/advanced/01-span.mdx) | Span<T> と配列の窓、ReadOnlySpan<T>、stackalloc、Memory<T>、ref struct、Stopwatch で時間を測る |
| [リフレクションと属性](../src/content/docs/advanced/02-reflection-and-attributes.mdx) | リフレクションと項目の読み取り、属性の定義と読み取り、トリミング |
| [ソースジェネレーター](../src/content/docs/advanced/03-source-generators.mdx) | ソースジェネレーター、partial メソッド、GeneratedRegex、JSON のソース生成、LibraryImport、インクリメンタルジェネレーター |
| [unsafe と相互運用](../src/content/docs/advanced/04-unsafe-and-interop.mdx) | unsafe、ポインター、fixed、DllImport、Marshal、BitConverter、呼び出し規約 |
| [スレッドと同期](../src/content/docs/advanced/05-threads-and-sync.mdx) | スレッド、Task.Run、Parallel.For、データ競合、lock、Lock 型、Interlocked、ConcurrentDictionary、デッドロックの防ぎ方 |
| [変更できないコレクションと文字・日時](../src/content/docs/advanced/06-immutable-text-and-time.mdx) | 変更できないコレクション、凍結コレクション、StringBuilder、StringComparison、日付・時刻・長さの型、DateTimeOffset と UTC |
| [HttpClient と JSON](../src/content/docs/advanced/07-http-and-json.mdx) | HttpClient、状態コードと HttpRequestException、HTTP の時間切れの判定(InnerException の型を調べる)、JsonSerializer で型に直す、欠けた項目と null の確認 |
| [await の仕組み](../src/content/docs/advanced/08-how-await-works.mdx) | await の続きと GetAwaiter、SynchronizationContext、ConfigureAwait、AsyncLocal と ExecutionContext、ValueTask |
| [並行処理の道具](../src/content/docs/advanced/09-concurrency-tools.mdx) | SemaphoreSlim、Channel、ThreadPool、Parallel.ForEach と Parallel.ForEachAsync、PLINQ |
| [式ツリーと dynamic](../src/content/docs/advanced/10-expressions-and-dynamic.mdx) | 式ツリーと Expression<TDelegate>、式ツリーの Compile、式ツリーの部品を読む・組み立てる、IQueryable<T> と O/R ミスマッチ、dynamic と DLR、ExpandoObject |
| [プロジェクトの組み立て](../src/content/docs/advanced/11-project-structure.mdx) | ソリューションと .sln・.slnx、クラスライブラリとプロジェクト参照、InternalsVisibleTo とフレンドアセンブリ、TargetFramework と LangVersion、#define・#if・#elif とビルドの記号、#region と #pragma warning、XML ドキュメントコメント |
| [メモリの片付け](../src/content/docs/advanced/12-memory-cleanup.mdx) | GC の世代と LOH、ファイナライザーが動く時期、Dispose(bool) の型、WeakReference<T>、StructLayout と構造体の並べ方、ボックス化とその避け方 |
| [シェルとコマンドライン](../src/content/docs/missing-semester/index.mdx) | — |
| [シェル入門](../src/content/docs/missing-semester/01-shell.mdx) | シェルとターミナル、pwd・cd・ls で場所を移る、絶対パスと相対パス、mkdir・cp・mv・rm でファイルを扱う、リダイレクト > >> <、パイプ \|、シェルスクリプトと #!、grep で行を選ぶ |
| [コマンドライン環境](../src/content/docs/missing-semester/02-command-line-environment.mdx) | 引数とオプション、ワイルドカード * と {}、標準出力と標準エラー出力、シェル変数と環境変数、PATH でコマンドを探す、終了コードと && \|\|、ジョブとシグナル、エイリアスと .bashrc |
| [データ加工](../src/content/docs/missing-semester/03-data-wrangling.mdx) | grep -v と grep -c、sed で文字を置き換える、正規表現のパターン、uniq -c で数え、sort -nr で並べる、awk で列を取り出す、xargs で出力を引数にする |
| [開発環境とツール](../src/content/docs/missing-semester/04-development-environment.mdx) | dotnet build の警告を読む、言語サーバーとエディターの知らせ、.editorconfig で知らせの重さを決める、dotnet format で書き方をそろえる |
| [エディター Vim](../src/content/docs/missing-semester/05-vim.mdx) | Vim のモードと閉じ方、Vim の動き、Vim の操作 + 動き、Vim で探す・置き換える、.vimrc とほかの道具の Vim モード |
| [デバッグとプロファイリング](../src/content/docs/missing-semester/06-debugging-profiling.mdx) | printf デバッグ、ログの段階、デバッガーとブレークポイント、例外の知らせの at の行を読む、time で real・user・sys を測る、プロファイラー |
| [バージョン管理と Git](../src/content/docs/missing-semester/07-version-control.mdx) | git add と git commit で版を記録する、blob・tree・commit と、番号を指す名前、ブランチを作り、merge でまとめる、衝突を解く、clone・push・pull でやり取りする、.gitignore で記録しない物を決める |
| [パッケージと配布](../src/content/docs/missing-semester/08-shipping-code.mdx) | dotnet pack でパッケージを作る、版の番号の決まり、packages.lock.json で版を固定する、dotnet publish の 2 つの配り方、GitHub Actions で自動でビルドする、NuGet パッケージ |
| [セキュリティと暗号](../src/content/docs/missing-semester/09-security.mdx) | パスワードの当てにくさ(エントロピー)、ハッシュ(SHA-256)、パスワードから鍵を作る(鍵導出)、AES で閉じて開ける、公開鍵と秘密鍵、署名で、署名した鍵と書き換えを確かめる |
| [コードの品質](../src/content/docs/missing-semester/10-code-quality.mdx) | テストで動いた行を数える(カバレッジ)、確かめる順を 1 つのファイルにまとめる、Git のフックで commit の前に確かめる、単体テストと xUnit |
| [AI エージェントとコーディング](../src/content/docs/missing-semester/11-agentic-coding.mdx) | エージェントが道具を使って繰り返す流れ、頼みの文と AGENTS.md で文脈を渡す、返ってきた変更を差分とテストで確かめる |
| [コードの外側](../src/content/docs/missing-semester/12-beyond-code.mdx) | コミットの説明に「なぜ」を書く、git add -p で変更を分けて記録する、小さくした再現を付けて Issue を書く |
| [ゲームプログラミングのパターン](../src/content/docs/game-patterns/index.mdx) | — |
| [ゲームループ](../src/content/docs/game-patterns/01-game-loop.mdx) | ゲームループ(入力を見る・進める・描く)、決まった刻みで進める、取り戻す回数の上限、FixedUpdate と物理の時間 |
| [毎フレームの更新](../src/content/docs/game-patterns/02-update-method.mdx) | 物ごとの Update を順に呼ぶ、生まれた物と消える物を Update の後でまとめる、Update を呼ぶ順番 |
| [二重バッファー](../src/content/docs/game-patterns/03-double-buffer.mdx) | 二重バッファー、指す先の入れ替え |
| [コマンド](../src/content/docs/game-patterns/04-command.mdx) | コマンド(したいことを命令のオブジェクトにする)、キーの付け替え、取り消しとやり直し、命令の記録と再生 |
| [状態](../src/content/docs/game-patterns/05-state.mdx) | 状態(様子ごとのクラス)、入るときと出るときの仕事、様子ごとの値 |
| [観察者](../src/content/docs/game-patterns/06-observer.mdx) | 観察者(聞きたい相手の一覧に知らせる)、解除の忘れ、知らせの途中の登録と解除 |
| [イベントキュー](../src/content/docs/game-patterns/07-event-queue.mdx) | イベントキュー(積んで後で取り出す)、待っている同じ要求をまとめる、途中で積まれた物を次のフレームに回す |
| [コンポーネント](../src/content/docs/game-patterns/08-component.mdx) | コンポーネント(物の仕事を部品に分ける)、部品どうしで持ち主の値を使う、部品どうしで知らせを送り合う |
| [型オブジェクト](../src/content/docs/game-patterns/09-type-object.mdx) | 型オブジェクト(種類をオブジェクトにする)、種類を文字のデータから読む、親の種類から値を受け継ぐ、データとコードの境目(動きは名前で選ぶ) |
| [プロトタイプ](../src/content/docs/game-patterns/10-prototype.mdx) | プロトタイプ(見本を写して作る)、中のリストまで新しく作って写す、写す形と、種類を指す形の違い |
| [サブクラス・サンドボックス](../src/content/docs/game-patterns/11-subclass-sandbox.mdx) | サブクラス・サンドボックス(基底クラスの道具だけで書く)、決まりを基底クラスの 1 か所で守る、道具を係のクラスに分ける |
| [バイトコード](../src/content/docs/game-patterns/12-bytecode.mdx) | バイトコード(命令の並びを機械で動かす)、スタックで計算する機械、文字の命令を数の並びに直す、まちがった命令を見張る上限 |
| [フライウェイト](../src/content/docs/game-patterns/13-flyweight.mdx) | フライウェイト(同じ値を 1 つにして分け合う)、要るときに作り、作ってある物を返す棚、分け合う物は読むだけにする |
| [オブジェクトプール](../src/content/docs/game-patterns/14-object-pool.mdx) | オブジェクトプール(前もって作り、借りて返す)、棚に空きがないときの決め方、借りた物を必ず返す、借りるたびに値をはじめに戻す |
| [データの局所性](../src/content/docs/game-patterns/15-data-locality.mdx) | データの局所性(一緒に使う値を並べる)、ECS で必要なデータを持つ物を選ぶ、class の配列と struct の配列に並ぶ物、毎フレーム使う値だけを配列に分ける |
| [ダーティフラグ](../src/content/docs/game-patterns/16-dirty-flag.mdx) | ダーティフラグ(変えたら印、要るときに計算)、書き換える道すべてで印を付ける、親が動いたら子にも印を付ける、いつ計算するか(すぐ・要るとき・区切り) |
| [空間分割](../src/content/docs/game-patterns/17-spatial-partition.mdx) | 空間分割(場所で区画に分ける)、探す範囲に重なる区画を全部調べる、区画の大きさを選ぶ、動いた物の区画を移す |
| [シングルトン](../src/content/docs/game-patterns/18-singleton.mdx) | シングルトン(1 つだけを、どこからでも使う)、どこからでも書き換えられる値は追いにくい、使うときに作る形と、作られる順番、使う物を引数で渡す |
| [サービスロケーター](../src/content/docs/game-patterns/19-service-locator.mdx) | サービスロケーター(約束・担当・案内所)、何もしない代役(Null Object)、担当を包んで記録を足す |
| [アルゴリズムとデータ構造](../src/content/docs/algorithms/index.mdx) | — |
| [問題の大きさと手数](../src/content/docs/algorithms/01-cost.mdx) | 計算量とオーダー |
| [探し方を選ぶ](../src/content/docs/algorithms/02-search.mdx) | 線形探索と二分探索 |
| [並べ替えの手順を比べる](../src/content/docs/algorithms/03-sort.mdx) | 選択・挿入・バブルソート |
| [分けて解く(分割統治)](../src/content/docs/algorithms/04-divide.mdx) | 分割統治とマージソート |
| [同じ計算を記録して使い回す(動的計画法)](../src/content/docs/algorithms/05-reuse.mdx) | メモ化と動的計画法 |
| [ハッシュで探す棚を絞る](../src/content/docs/algorithms/06-hash.mdx) | ハッシュの衝突 |
| [連結リストで曲順を変える](../src/content/docs/algorithms/07-links.mdx) | 連結リスト |
| [どちらの端から使うか](../src/content/docs/algorithms/08-ends.mdx) | 両端キュー |
| [木と二分探索木](../src/content/docs/algorithms/09-tree.mdx) | 二分探索木 |
| [二分ヒープと優先度付きキュー](../src/content/docs/algorithms/10-priority.mdx) | 二分ヒープと優先度付きキュー |
| [グラフで経路を探す](../src/content/docs/algorithms/11-routes.mdx) | グラフ探索と最短経路 |
| [相手の次の手を読む（ミニマックス）](../src/content/docs/algorithms/12-minimax.mdx) | ミニマックス法と枝刈り |
| [コンピューターのしくみ](../src/content/docs/systems/index.mdx) | — |
| [ビットで数を表す](../src/content/docs/systems/01-bits.mdx) | ビットと2進数 |
| [文字とバイトの境目](../src/content/docs/systems/02-text.mdx) | UTF-8 と UTF-16 |
| [小さな機械でプログラムを動かす](../src/content/docs/systems/03-machine.mdx) | CPU と命令の実行 |
| [プロセスとスレッドが交代する](../src/content/docs/systems/04-process.mdx) | プロセスとスケジューリング |
| [ページとページフォールト](../src/content/docs/systems/05-pages.mdx) | 仮想メモリとページ |
| [少しずつ届くバイトをつなぎ直す](../src/content/docs/systems/06-stream.mdx) | ストリームとバッファー |
| [住所と窓口を決めて、データを送る](../src/content/docs/systems/07-network.mdx) | 通信の宛先とポート |
| [データベースと SQL](../src/content/docs/database/index.mdx) | — |
| [茶葉と一杯の記録をキーで結ぶ](../src/content/docs/database/01-keys.mdx) | 主キーと外部キー |
| [飲みたい一杯を条件で探す](../src/content/docs/database/02-query.mdx) | SQL の SELECT と WHERE |
| [結合で茶葉と記録を並べる](../src/content/docs/database/03-join.mdx) | 内部結合と左外部結合 |
| [数える単位を決めて集計する](../src/content/docs/database/04-group.mdx) | GROUP BY と COUNT |
| [変更の範囲を絞り、失敗したら戻す](../src/content/docs/database/05-update.mdx) | トランザクションとロールバック |
| [索引で探す手間とキャッシュの鮮度](../src/content/docs/database/06-index.mdx) | 索引とキャッシュ |
| [記録を残してアプリの単位を変える](../src/content/docs/database/07-evolve.mdx) | データ移行と切り戻し |
| [Web アプリのしくみ](../src/content/docs/web-apps/index.mdx) | — |
| [幅が変わっても読める注文画面](../src/content/docs/web-apps/01-screen.mdx) | レスポンシブレイアウト |
| [操作から表示までを一方向にたどる](../src/content/docs/web-apps/02-events.mdx) | イベントと画面の状態 |
| [HTTP で注文の往復を読む](../src/content/docs/web-apps/03-http.mdx) | HTTP リクエストとレスポンス |
| [JSON でやり取りの約束を決める](../src/content/docs/web-apps/04-json.mdx) | JSON と JsonDocument、注文データの検証 |
| [注文を受けて、本人の控えを返す](../src/content/docs/web-apps/05-service.mdx) | Web API とアクセス権 |
| [待っている間に選び直したら](../src/content/docs/web-apps/06-wait.mdx) | 非同期の応答順序 |
| [返事がなくても注文を重ねない](../src/content/docs/web-apps/07-retry.mdx) | 再試行と冪等性 |
| [総合課題　お店に変更を届ける](../src/content/docs/web-apps/08-release.mdx) | リリースと動作確認 |
| [要望から設計する実習](../src/content/docs/design-lab/index.mdx) | — |
| [「うまく貸して」を試せる約束にする](../src/content/docs/design-lab/01-requirements.mdx) | 要件と受け入れ条件 |
| [どの入力を試すか決める](../src/content/docs/design-lab/02-cases.mdx) | nameof で名前を文字列にする、同値分割と境界値分析 |
| [棚の数を守る担当を決める](../src/content/docs/design-lab/03-responsibility.mdx) | 責務の分離 |
| [時計と通知を外から渡す](../src/content/docs/design-lab/04-injection.mdx) | 依存性の注入（DI） |
| [札を一つ作るか、案内と一式で作るか](../src/content/docs/design-lab/05-factory.mdx) | Factory パターン |
| [枚数と袋を聞いてから注文を仕上げる](../src/content/docs/design-lab/06-builder.mdx) | Builder パターン |
| [札を包んで印を足す](../src/content/docs/design-lab/07-decorate.mdx) | Decorator パターン |
| [総合課題　最後の一枚を予約できる受付](../src/content/docs/design-lab/08-project.mdx) | StringSplitOptions.RemoveEmptyEntries、予約と取消の状態遷移 |
| [ゲームに使うベクトルと図形](../src/content/docs/geometry/index.mdx) | — |
| [点とベクトルで目的地へ進む](../src/content/docs/geometry/01-vectors.mdx) | 位置と変位ベクトル |
| [内積で前にある目印を探す](../src/content/docs/geometry/02-dot.mdx) | 内積と投影 |
| [外積で道の左右と面の向きを調べる](../src/content/docs/geometry/03-cross.mdx) | 外積と法線 |
| [部品の座標を全体の座標に変える](../src/content/docs/geometry/04-transform.mdx) | ローカル座標と座標変換 |
| [角度の折り返しと立体の回転](../src/content/docs/geometry/05-rotation.mdx) | 角度の折り返しと回転 |
| [円と箱の接触を見つける](../src/content/docs/geometry/06-collision.mdx) | 円と箱の当たり判定 |
| [カメラから見た位置を画面に写す](../src/content/docs/geometry/07-camera.mdx) | カメラ座標と透視投影 |
| [Unity のトラブルを解く](../src/content/docs/unity-studio/index.mdx) | — |
| [同じ素材の大きさと位置をそろえる](../src/content/docs/unity-studio/01-import.mdx) | AssetBundle で素材を読み込む順番、タイルマップに絵を並べるときの間隔、モデルの単位とピボット |
| [消えた案内板を、まだ呼んでいないか](../src/content/docs/unity-studio/02-lifetime.mdx) | PlayerPrefs で音量の設定を残す、Update のあとに呼ばれる LateUpdate、名前を変えた欄に古いシーンの値を戻す、Unity のシリアライズと生存期間 |
| [押したのに鳴らないボタンを調べる](../src/content/docs/unity-studio/03-input.mdx) | Input System と InputAction、フレームと入力の受け渡し |
| [ロボットの動きを、矢印の表で直す](../src/content/docs/unity-studio/04-animation.mdx) | Animator の遷移条件 |
| [止まったカートは、着いたのか迷ったのか](../src/content/docs/unity-studio/05-navigation.mdx) | NavMesh の経路の状態 |
| [画面の形が変わっても、ボタンを残す](../src/content/docs/unity-studio/06-layout.mdx) | RectTransform のアンカー |
| [説明の声を、BGM に埋もれさせない](../src/content/docs/unity-studio/07-sound.mdx) | 音量比とデシベル |
| [紙ふぶきを、スマホでも滑らかに降らせる](../src/content/docs/unity-studio/08-budget.mdx) | 小さな粒を生んで消す粒子システム、フレーム時間とプロファイリング |
| [センサーの値と機械学習](../src/content/docs/simulation/index.mdx) | — |
| [点滅を記録する時刻と欠測](../src/content/docs/simulation/01-samples.mdx) | 標本化と欠測 |
| [短い音の強さと表示の遅れ](../src/content/docs/simulation/02-signal.mdx) | 信号の平滑化 |
| [模型の関節と目盛りの対応](../src/content/docs/simulation/03-frames.mdx) | XR Origin と頭の位置、座標系の対応付け |
| [記録した時刻に合わせて展示を再生する](../src/content/docs/simulation/04-sync.mdx) | 時刻合わせと補間 |
| [小さな画像からテンソルを作る](../src/content/docs/simulation/05-tensor.mdx) | テンソルと入力の正規化 |
| [色から札の種類と角度を予測する](../src/content/docs/simulation/06-inference.mdx) | 機械学習の推論 |
| [別の展示室で予測の外れ方を調べる](../src/content/docs/simulation/07-evaluate.mdx) | 評価データと分布の変化 |
| [みんなで使う空間のしくみ](../src/content/docs/shared-worlds/index.mdx) | — |
| [通知の種類と長さを読む](../src/content/docs/shared-worlds/01-framing.mdx) | メッセージの形式と版 |
| [送り先ごとに番号を分ける](../src/content/docs/shared-worlds/02-delivery.mdx) | 宛先と配信範囲 |
| [途中参加で残すものを決める](../src/content/docs/shared-worlds/03-events.mdx) | イベントと状態の区別 |
| [共有の値を確定する担当を決める](../src/content/docs/shared-worlds/04-owner.mdx) | 共有状態の所有者 |
| [全体と差分で画面をそろえる](../src/content/docs/shared-worlds/05-snapshot.mdx) | 状態のスナップショット |
| [実習 二人の操作と途中参加を再現する](../src/content/docs/shared-worlds/06-room.mdx) | 途中参加と再同期 |

## コース

| ページ | このページで初めて学ぶ概念 |
| --- | --- |
| [C# 入門コース](../src/content/docs/course/index.mdx) | — |
| [第0週 関数と変数](../src/content/docs/course/week0/index.mdx) | コンパイルと実行・文とセミコロン・文字列リテラル、Console.WriteLine、Console.Write、Console.ReadLine と標準入力、トップレベルステートメントと Main、変数の宣言と代入、数値型 int・long・float・double・decimal、数値リテラルの接尾辞・基数・桁区切り、文字列の連結、文字列補間、文字列の Trim・Replace、算術演算と整数の割り算・剰余、数値型の Parse、メソッドの定義・引数・戻り値・ローカル関数、null と値がない状態、null 合体演算子 ?? |
| [かさ札の名前を整える](../src/content/docs/course/week0/umbrella-tag.mdx) | — |
| [回覧メモの目印を清書する](../src/content/docs/course/week0/notice-marks.mdx) | — |
| [おやつの総数を数える](../src/content/docs/course/week0/snack-count.mdx) | — |
| [銭湯の掃除時間をまとめる](../src/content/docs/course/week0/bathhouse-cleaning.mdx) | — |
| [第1週 条件分岐](../src/content/docs/course/week1/index.mdx) | bool と true・false、比較演算子、論理演算子と短絡評価、if・else による条件分岐、switch 式 |
| [花壇の水やり看板](../src/content/docs/course/week1/plant-sign.mdx) | — |
| [読書会のブックカバー](../src/content/docs/course/week1/book-cover.mdx) | — |
| [屋上観察会の受付](../src/content/docs/course/week1/rooftop-entry.mdx) | — |
| [工作市の参加費](../src/content/docs/course/week1/craft-fee.mdx) | — |
| [第2週 繰り返し](../src/content/docs/course/week2/index.mdx) | 変数のスコープ、プロパティの読み取りと Length、複合代入、インクリメント・デクリメント、while・do-while・for・continue、break で抜ける、配列・要素・添字、foreach、List<T> とコレクション、Dictionary<TKey, TValue> |
| [スタンプ散歩の道しるべ](../src/content/docs/course/week2/stamp-trail.mdx) | — |
| [返却本の棚卸し](../src/content/docs/course/week2/return-cart.mdx) | — |
| [落とし物の掲示板](../src/content/docs/course/week2/lost-board.mdx) | — |
| [おやつ会の投票箱](../src/content/docs/course/week2/snack-votes.mdx) | — |
| [第3週 例外](../src/content/docs/course/week3/index.mdx) | 桁あふれと checked・unchecked、数値型の TryParse、out で受け取る結果、例外と try・catch、null 許容参照型 string? |
| [植木鉢の持ち寄り受付](../src/content/docs/course/week3/plant-pots.mdx) | — |
| [お弁当棚の番号確認](../src/content/docs/course/week3/lunch-shelf.mdx) | — |
| [星空上映会の席予約](../src/content/docs/course/week3/festival-seats.mdx) | — |
| [灯ろう募金の3件受付](../src/content/docs/course/week3/lantern-donations.mdx) | — |
| [第4週 ライブラリ](../src/content/docs/course/week4/index.mdx) | コンソールプロジェクトと dotnet run、数値の書式指定とカルチャ、生文字列リテラル、暗黙の型変換と明示的キャスト、条件演算子 ?:、名前付き引数と省略可能な引数、Math.Clamp、Math の基本操作、名前空間・namespace・using ディレクティブ、地域設定によらない書式 FormattableString.Invariant、リソースを片付ける using 宣言、Random と固定シード、JSON と JsonDocument、NuGet パッケージ |
| [モザイク用タイルのシート](../src/content/docs/course/week4/mosaic-sheets.mdx) | — |
| [ロッカーの引換札](../src/content/docs/course/week4/locker-ticket.mdx) | — |
| [青インクの割合](../src/content/docs/course/week4/blue-ink.mdx) | Math.Round と丸め方 |
| [工作コーナーのくじ引き](../src/content/docs/course/week4/corner-draw.mdx) | — |
| [在庫から工作セットを作る](../src/content/docs/course/week4/stock-json.mdx) | — |
| [第5週 単体テスト](../src/content/docs/course/week5/index.mdx) | void の戻り値なし、public による公開、private・internal とカプセル化、単体テストと xUnit |
| [ラベルを比べる確認関数](../src/content/docs/course/week5/label-check.mdx) | — |
| [お茶代の境界を確かめる](../src/content/docs/course/week5/tea-price.mdx) | — |
| [学習バッジの失敗を知らせる](../src/content/docs/course/week5/badge-check.mdx) | — |
| [材料袋の確認をまとめる](../src/content/docs/course/week5/bag-suite.mdx) | — |
| [ロッカー料金と例外の確認](../src/content/docs/course/week5/locker-check.mdx) | throw と再スロー、nameof で名前を文字列にする |
| [第6週 ファイル入出力](../src/content/docs/course/week6/index.mdx) | 文字列の Split、string.Join、リソースを片付ける using 文、ファイル入出力・CSV・StreamWriter と文字コード |
| [お花見の受付名簿](../src/content/docs/course/week6/guest-list.mdx) | — |
| [ちょうちんの個数表](../src/content/docs/course/week6/lantern-total.mdx) | — |
| [掲示メモを清書する](../src/content/docs/course/week6/notice-copy.mdx) | — |
| [工作棚の補充リスト](../src/content/docs/course/week6/shelf-restock.mdx) | — |
| [夏祭りの売り場別報告書](../src/content/docs/course/week6/booth-report.mdx) | — |
| [第7週 正規表現](../src/content/docs/course/week7/index.mdx) | 逐語的文字列とエスケープ、正規表現と Regex・グループ |
| [受付スタンプの番号](../src/content/docs/course/week7/stamp-code.mdx) | — |
| [おやつメモの袋数](../src/content/docs/course/week7/snack-note.mdx) | — |
| [案内文のすき間](../src/content/docs/course/week7/notice-spaces.mdx) | — |
| [道具棚の札を読む](../src/content/docs/course/week7/shelf-card.mdx) | — |
| [送迎便の出発時刻](../src/content/docs/course/week7/departure-clock.mdx) | — |
| [第8週 オブジェクト指向](../src/content/docs/course/week8/index.mdx) | 式形式のメソッドとメンバー、クラス宣言・フィールド・インスタンス、参照型の代入とコピー、コンストラクターと new、this とコンストラクターの連鎖、プロパティの定義・get・set、static メンバー・static クラス、継承・基底クラス・base、virtual・override・多態性、レコードと with 式 |
| [本棚の読書カード](../src/content/docs/course/week8/reading-card.mdx) | — |
| [ベランダの苗トレー](../src/content/docs/course/week8/seed-tray.mdx) | — |
| [工作室の補充箱](../src/content/docs/course/week8/supply-box.mdx) | — |
| [小さな展示室の入場券](../src/content/docs/course/week8/exhibit-ticket.mdx) | — |
| [おでかけ候補を整理する](../src/content/docs/course/week8/picnic-plan.mdx) | — |
| [第9週 一覧を扱う道具と非同期処理](../src/content/docs/course/week9/index.mdx) | IEnumerable<T> と列挙、列挙型 enum、パターンマッチング、ラムダ式、遅延評価、LINQ の抽出・射影・ソート・集計、非同期処理 async・await・Task |
| [予算内のおやつ](../src/content/docs/course/week9/snack-budget.mdx) | — |
| [貸出ボードの案内](../src/content/docs/course/week9/loan-board.mdx) | Enum.Parse・TryParse |
| [散歩の歩数まとめ](../src/content/docs/course/week9/step-summary.mdx) | StringSplitOptions.RemoveEmptyEntries |
| [お届け箱の仕分け](../src/content/docs/course/week9/parcel-sorting.mdx) | — |
| [本の取り置きリスト](../src/content/docs/course/week9/book-reservations.mdx) | — |
| [最終課題](../src/content/docs/course/final-project.mdx) | — |

## Unity

| ページ | このページで初めて学ぶ概念 |
| --- | --- |
| [Unity で学ぶ C#](../src/content/docs/unity/index.mdx) | GameObject・エディター・Inspector・Prefab、シェーダー・レンダーパイプライン・URP、Profiler |
| [Basics シリーズ（概要）](../src/content/docs/unity/basics/index.mdx) | — |
| [ゲームオブジェクトとスクリプト（時計を作る）](../src/content/docs/unity/basics/01-game-objects-and-scripts.mdx) | コンポーネント・MonoBehaviour・SerializeField、Transform・座標・親子関係・Quaternion.Euler、Awake・Update とフレーム・Debug.Log、DateTime・TimeSpan |
| [グラフを作る（立方体で関数を描く）](../src/content/docs/unity/basics/02-building-a-graph.mdx) | Instantiate・SetParent・Vector3 による配置、Mathf.Sin・PI と Time.time、メッシュ・Shader Graph・HLSL |
| [数学的な曲面（関数ライブラリ）](../src/content/docs/unity/basics/03-mathematical-surfaces.mdx) | パラメトリック曲面と Mathf.Cos・Sqrt・Abs |
| [パフォーマンスを測る（フレームレートと関数の切り替え）](../src/content/docs/unity/basics/04-measuring-performance.mdx) | フレームレート・Frame Debugger・計測用 UI・GPU インスタンシング、補間 Lerp・SmoothStep と Random.Range、Unity の Min 属性 |
| [コンピュートシェーダー](../src/content/docs/unity/basics/05-compute-shaders.mdx) | ComputeShader・GPU カーネル・ComputeBuffer の確保と解放、RenderParams・Bounds・MaterialPropertyBlock |
| [ジョブ](../src/content/docs/unity/basics/06-jobs.mdx) | Job System・IJobFor・JobHandle・NativeArray、Burst・Unity.Mathematics・SIMD、OnValidate、Transform.lossyScale、Quaternion.identity |
| [有機的なばらつき](../src/content/docs/unity/basics/07-organic-variety.mdx) | Gradient・Unity の Color・Vector4、Random.value・InitState とヴァイル数列 |
| [Movement シリーズ（概要）](../src/content/docs/unity/movement/index.mdx) | — |
| [球を滑らせる](../src/content/docs/unity/movement/01-sliding-a-sphere.mdx) | Trail Renderer で通った道を描く、Input System と InputAction、移動の速度と Vector2、加速度と Mathf.MoveTowards、Rect で移動範囲を決める |
| [物理で球を動かす](../src/content/docs/unity/movement/02-physics.mdx) | コライダーで当たりを調べる、Rigidbody と linearVelocity、Physics Material で滑り方を決める、FixedUpdate と物理の時間、接触の法線、地面とみなす角度・内積・面に沿う方向、重力からジャンプに必要な速さを求める |
| [地面との接触を保つ](../src/content/docs/unity/movement/03-surface-contact.mdx) | レイキャストで下にある物を調べる、レイヤーと LayerMask で調べる物を選ぶ、接地補正で地面に沿う動きに戻す、複数の急な面に支えられる球 |
| [球の周りを回るカメラ](../src/content/docs/unity/movement/04-orbit-camera.mdx) | Update のあとに呼ばれる LateUpdate、Rigidbody の Interpolate、球の周りを回るカメラ、カメラの向きを基準にした移動、BoxCast で画面の手前まで壁を調べる |
| [重力の向きを変える](../src/content/docs/unity/movement/05-custom-gravity.mdx) | 重力と上の向きを場所ごとに決める、その場所の上に合わせて歩く、重力に合わせてカメラの上を回す、Rigidbody に独自の重力を加える |
| [いくつもの重力を重ねる](../src/content/docs/unity/movement/06-complex-gravity.mdx) | 重力の源を足し合わせる、平面を境に強さが変わる重力、Gizmos で重力が届く範囲を描く、カメラが上を向き直す速さ、球の重力と内外の届く範囲、箱の面や角の方へ引く重力 |
| [動く床に乗る](../src/content/docs/unity/movement/07-moving-the-ground.mdx) | 力で押されずに動く床、Animation Clip と時刻ごとの目印、床との接続と接続の速度、回る床の上の一点を追う |
| [壁を登る](../src/content/docs/unity/movement/08-climbing.mdx) | 登れる壁との接触を見分ける、壁の上と横を入力の向きにする、壁に吸い付く力で角を回る |
| [水の中を泳ぐ](../src/content/docs/unity/movement/09-swimming.mdx) | トリガーで水の範囲を調べる、水面まで測って沈んだ割合を求める、沈んだ割合だけ水の抵抗を受ける、浮力で重力の一部を打ち消す、水中で上と下へ泳ぐ、動く水の速さに合わせて泳ぐ、浮力を掛ける点を分けて箱を支える |
| [反応する仕掛けを作る](../src/content/docs/unity/movement/10-reactive-environment.mdx) | 場所に入った物を押し上げる、最初の入域と最後の退域を知らせる、UnityEvent で通知の行先をつなぐ、進み具合を時間で進めて往復する、二つの位置の間で床を動かす |
| [球を転がす](../src/content/docs/unity/movement/11-rolling.mdx) | 速度の差をまとめて制限する、移動距離から球が回る角度を求める、進行方向に合わせて模様をそろえる、床の移動と回転に合わせて球を見せる |
| [Object Management シリーズ（概要）](../src/content/docs/unity/object-management/index.mdx) | — |
| [物を保存して戻す](../src/content/docs/unity/object-management/01-persisting-objects.mdx) | ファイル入出力・CSV・StreamWriter と文字コード、ファイルに数を順番に保存する、保存先を決める、物ごとに保存と読み込みを任せる |
| [形と色を増やす](../src/content/docs/unity/object-management/02-object-variety.mdx) | 工場から形を作る、設定を保存する ScriptableObject、形と材質の番号を記録する、保存形式の版を見分ける、形ごとの色を変える |
| [物を使い回す](../src/content/docs/unity/object-management/03-reusing-objects.mdx) | 使い終えた形をプールに戻す、時間に合わせて生成と回収を進める |
| [複数のシーンを使う](../src/content/docs/unity/object-management/04-multiple-scenes.mdx) | シーンを重ねて読み込む、シーンの読み込みを待つ、使い回す形を専用のシーンに置く、保存したレベルへ戻る |
| [生成ゾーンを作る](../src/content/docs/unity/object-management/05-spawn-zones.mdx) | 形を出す範囲を決める生成ゾーン、別のシーンの物をつなぐ入り口、複数のゾーンをまとめる複合ゾーン |
| [ゲームの状態をもっと保存する](../src/content/docs/unity/object-management/06-more-game-state.mdx) | 乱数の続きを保存して再現する、保存ファイルをメモリへ写して待つ、レベルに置いた物の状態を保存する |
| [形ごとに動きと色を設定する](../src/content/docs/unity/object-management/07-configuring-shapes.mdx) | 大量の形の更新を一か所にまとめる、ゾーンごとに動きと色の範囲を決める、Inspector の表示を自分で整える |
| [複数の工場と複合シェイプ](../src/content/docs/unity/object-management/08-more-factories.mdx) | 複数の部品を持つ形と複数色の保存、複数の工場を使い分けて回収する |
| [形の振る舞いを組み合わせる](../src/content/docs/unity/object-management/09-shape-behavior.mdx) | 形に必要な振る舞いだけを付ける、振る舞いを種類ごとに取り置く、年齢を使って形を往復させる |
| [形のまわりを回る衛星を作る](../src/content/docs/unity/object-management/10-satellites.mdx) | 動く形のまわりを回る、形を借りたときの番号を覚える、保存番号から親を結び直す、レベルごとに形の数を制限する |
| [形が育って消えるまでを作る](../src/content/docs/unity/object-management/11-lifecycle.mdx) | 育つ・成長後・縮む時間をつなぐ、一覧の更新後に形を回収する、縮み始めた形を先頭に集める |
| [自動で形が出入りするレベルを作る](../src/content/docs/unity/object-management/12-more-complex-levels.mdx) | ゾーンが自動生成する進み具合を持つ、範囲に入った形を回収する、範囲を出た形を回収する、生成元のレイヤーを形に引き継ぐ、レベルの仕掛けを登録した順に更新する、名前を変えた欄に古いシーンの値を戻す |
| [Procedural Meshes シリーズ（概要）](../src/content/docs/unity/procedural-meshes/index.mdx) | — |
| [メッシュを作る](../src/content/docs/unity/procedural-meshes/01-creating-a-mesh.mdx) | 頂点の番号と三角形の表、面から出る法線で光を受ける、UV で画像の位置を決める、接線で画像の右を知らせる、書き込み用の MeshData、頂点の値を一列か属性別の列に並べる、サブメッシュと形を囲む境界 |
| [正方形の格子を作る](../src/content/docs/unity/procedural-meshes/02-square-grid.mdx) | 解像度に合わせて格子を分ける、形を決める側と値を書く側を分ける、行ごとにメッシュを書く欄を分ける |
| [格子の並べ方を変える](../src/content/docs/unity/procedural-meshes/03-modified-grid.mdx) | 格子の境目で頂点を共用する、描く直前に頂点を波で動かす、波の傾きから法線と接線を求める |
| [三角形の格子を作る](../src/content/docs/unity/procedural-meshes/04-triangle-grid.mdx) | 行をずらして正三角形を並べる、中心に六枚集めて六角形を作る |
| [格子を巻いて球を作る](../src/content/docs/unity/procedural-meshes/05-uv-sphere.mdx) | 格子を巻いて UV 球を作る、球の極で三角形と模様をそろえる、模様の継ぎ目に同じ位置の点を置く、一つの角度の正弦と余弦を同時に求める、球に緯度経度の画像を貼る、箱の六面から方向で色を読む |
| [立方体から球を作る](../src/content/docs/unity/procedural-meshes/06-cube-sphere.mdx) | 立方体の六面から球を作る、球の上で点が集まりにくくする補正式 |
| [面の間で頂点を共用する球を作る](../src/content/docs/unity/procedural-meshes/07-seamless-cube-sphere.mdx) | 頂点には位置だけをしまう、立方体の面をまたいで頂点を共用する、メッシュの頂点と三角形を並べ替える |
| [八面体から球を作る](../src/content/docs/unity/procedural-meshes/08-octasphere.mdx) | 八面体の四組の面から球を作る、球の位置から横と縦の角度を戻す |
| [球面の最短経路に沿って点を置く](../src/content/docs/unity/procedural-meshes/09-geodesic-octasphere.mdx) | 南北の極を結ぶ子午線、球の表面を最短で結ぶ測地線、内積から球の上で回す角度を求める |
| [正二十面体から球を作る](../src/content/docs/unity/procedural-meshes/10-icosphere.mdx) | 正三角形が20枚集まった正二十面体、正二十面体の四枚の面を一つの帯として組む、正二十面体の面を分けて二十面体球を作る |
| [疑似乱数ノイズ シリーズ（概要）](../src/content/docs/unity/pseudorandom-noise/index.mdx) | — |
| [ハッシュでばらつきを作る](../src/content/docs/unity/pseudorandom-noise/01-hashing.mdx) | 符号なし整数 uint、ビットをずらして回転・混合する、種と座標を混ぜる SmallXXHash |
| [空間の座標をハッシュにする](../src/content/docs/unity/pseudorandom-noise/02-hashing-space.mdx) | 形の座標と模様を読むドメイン、拡大後も法線を面に垂直にする、点の行と列を交換して四点を計算する |
| [値ノイズ](../src/content/docs/unity/pseudorandom-noise/03-value-noise.mdx) | 格子の角に数を置く値ノイズ、双線形補間と三線形補間、端をなめらかにつなぐ五次の補間曲線、形を描く部分と模様を作る部分を共用する |
| [パーリンノイズ](../src/content/docs/unity/pseudorandom-noise/04-perlin-noise.mdx) | 格子の角に置く勾配、角から点への差で作るパーリンノイズ、最大値からパーリンノイズの幅をそろえる |
| [ノイズを重ねて模様を変える](../src/content/docs/unity/pseudorandom-noise/05-noise-variants.mdx) | 大きさの違う模様を重ねるフラクタルノイズ、上下を折り返すタービュランス、端の番号を戻して模様を繰り返す |
| [ボロノイノイズ](../src/content/docs/unity/pseudorandom-noise/06-voronoi-noise.mdx) | マスに置いた点までの距離を使うボロノイノイズ、一番目と二番目の距離を使う、直線距離とチェビシェフ距離 |
| [シンプレックスノイズ](../src/content/docs/unity/pseudorandom-noise/07-simplex-noise.mdx) | 角の影響を距離で薄めるカーネル、三角形や四面体に分ける単体格子 |
| [疑似乱数サーフェス シリーズ（概要）](../src/content/docs/unity/pseudorandom-surfaces/index.mdx) | — |
| [面に高さを付ける](../src/content/docs/unity/pseudorandom-surfaces/01-surface-elevation.mdx) | nameof で名前を文字列にする、頂点の高さを変える変位 |
| [シンプレックスノイズの傾きを求める](../src/content/docs/unity/pseudorandom-surfaces/02-simplex-derivatives.mdx) | ノイズの値と微分を一組にする、変わる二つの数を掛けたときの微分、重なった計算の倍率を追う連鎖律、傾きから解析的な法線を作る、折り返した谷を滑らかにする |
| [パーリンノイズの傾きを求める](../src/content/docs/unity/pseudorandom-surfaces/03-perlin-derivatives.mdx) | 値と混ぜる割合を追う補間の微分 |
| [ボロノイノイズの傾きを求める](../src/content/docs/unity/pseudorandom-surfaces/04-voronoi-derivatives.mdx) | 点から離れる速さを求める距離の微分、候補の交代を丸める滑らかな最小値、指数と対数で近い距離を混ぜる Log-Sum-Exp |
| [球の起伏と法線](../src/content/docs/unity/pseudorandom-surfaces/05-spherical-elevation.mdx) | ノイズで球の半径を変える、もう一本の接線を立てる従接線、傾きから球を離れる成分を引く |
| [面に沿って粒子を流す](../src/content/docs/unity/pseudorandom-surfaces/06-surface-flow.mdx) | 小さな粒を生んで消す粒子システム、粒子の位置と速さをジョブで更新する、傾きから斜面を下る速さを求める、傾きを横へ向けるカールノイズ |
| [Prototypes シリーズ（概要）](../src/content/docs/unity/prototypes/index.mdx) | — |
| [パドルで四角い球を打ち返す](../src/content/docs/unity/prototypes/01-paddle-square.mdx) | 球が板に当たった位置を打点係数で表す、遊びの場面とフレーム内の順番を決める、HDR と Bloom で明るい物のまわりをにじませる、ばねのようにカメラを元の位置へ戻す |
| [六つの隣を調べる Minecomb](../src/content/docs/unity/prototypes/02-minecomb.mdx) | 列のずれに合わせて六近傍を求める、ジョブの中で種から乱数を作る、35個の点に立方体でビットマップ記号を描く、フラッドフィルで地雷が隣にないマスから連続して開く |
| [街の屋根を走り続ける](../src/content/docs/unity/prototypes/03-runner-2.mdx) | 押した長さでジャンプを変える、建物を列につなぎ再利用する、1フレームを短く刻んで当たりを調べる |
| [迷路を歩き、追う・逃げる](../src/content/docs/unity/prototypes/04-maze-2.mdx) | カプセルに沿って壁に当たる人を歩かせる、通路を一本ずつ伸ばして全マスをつなぐ、匂いの数を開いた通路へ広げる、読む配列と書く配列を分けるダブルバッファー、匂いを比べて追う相手と逃げる相手を動かす |
| [タイルを回して長い道をつなぐ](../src/content/docs/unity/prototypes/05-serpensquares.mdx) | 要素が増減する NativeList をジョブに渡す、入り口の組と使用済みの橋を記録する |
| [三つそろえて連鎖する Match 3](../src/content/docs/unity/prototypes/06-match-3.mdx) | 盤面の計算と駒の表示を分ける、消去と落下から連鎖を作る、そろった列を数えて得点の倍率を上げる、仮交換で次に打てる手を探す |
| [跳ねる球を割りながら生き残る](../src/content/docs/unity/prototypes/07-bouncy-ball-shooter.mdx) | 端をまたぐ近い差を求める、重なり量と重さで球を押し戻す、目標へ近づくほど速さを落とす SmoothDamp、余り時間で表示位置を予測する、NativeReference でジョブと1個の数を共有する |
| [Tower Defense シリーズ（概要）](../src/content/docs/unity/tower-defense/index.mdx) | — |
| [盤面を作り、目的地への道を調べる](../src/content/docs/unity/tower-defense/01-the-board.mdx) | 近いマスから調べる幅優先探索 |
| [敵を生み、道に沿って動かす](../src/content/docs/unity/tower-defense/02-enemies.mdx) | タイルの境をつないで進む、円の四分の一の長さで曲がる |
| [塔で敵を見つけ、レーザーを当てる](../src/content/docs/unity/tower-defense/03-towers.mdx) | 敵の大きさを含めて塔の射程を比べる、移動した位置を当たり判定へ伝える、時間の長さに合わせてダメージを引く |
| [砲弾を飛ばして範囲にダメージを与える](../src/content/docs/unity/tower-defense/04-ballistics.mdx) | 横の進みと重力による落ち込みから弾道を求める、縦と横の比から床に届く発射角を求める、着弾時に爆発範囲へ一度だけダメージを渡す、時間ごとの大きさや透明さを決める AnimationCurve |
| [敵の波を組み立てて勝敗を決める](../src/content/docs/unity/tower-defense/05-scenarios.mdx) | 出現列と波を並べて一試合を作る、待ち時間の余りを次の波へ渡す、突破と残りの敵から勝敗を決める |
| [敵の登場・移動・退場をアニメーションでつなぐ](../src/content/docs/unity/tower-defense/06-animation.mdx) | クリップから見た目へ動きを届ける PlayableGraph、二つの姿の割合を変えて動きを切り替える、歩く動きでモデル自体を移動させるルートモーション |
| [Flow シリーズ（概要）](../src/content/docs/unity/flow/index.mdx) | — |
| [模様をゆがめて流れを描く](../src/content/docs/unity/flow/01-texture-distortion.mdx) | 画像を読む場所をずらして模様を流す、色補正をせずに画像から数を読む、二枚の模様を半周期ずらして重ねる、高さの傾きを画像にしまい法線を求める |
| [流れる向きへ水面の模様をそろえる](../src/content/docs/unity/flow/02-directional-flow.mdx) | 画像を読む位置と光の傾きを流れへ向ける、四組の区画を重ねて境目の線を消す、四分の一区画ずらした格子で明るさのむらを散らす、遠くに描くために小さくした画像を用意するミップマップ |
| [頂点を動かして波を作る](../src/content/docs/unity/flow/03-waves.mdx) | 点を円に沿って動かして波の山を尖らせる、波長に合わせて山の鋭さを決める、波長から山が進む速さを決める |
| [水の向こう側に霧とゆがみを重ねる](../src/content/docs/unity/flow/04-looking-through-water.mdx) | 背景を先に描いて半透明の水を重ねる、深度テクスチャから水の中を通る長さを求める、描き終えた背景の色を画像として読む、底までの長さに応じて水の色へ近づける、水面の傾きで背景を読む場所をずらす |
| [Custom SRP シリーズ（概要）](../src/content/docs/unity/custom-srp/index.mdx) | — |
| [カメラの一枚を描く手順を作る](../src/content/docs/unity/custom-srp/01-custom-render-pipeline.mdx) | カメラごとの描画パイプラインを組み立てる、保存したパイプラインアセットから描画を始める、Render Graph へ描く作業と読み書きを登録する、描く命令をコマンドバッファーにためる、深度バッファーに手前の物までの近さを残す、カメラから外れた物を候補から外す、描く物と順番を描画リストにまとめる、描画キューの番号で物を分ける、二台目のカメラが色と深度を残すか決める |
| [描画の準備と呼び出しをまとめる](../src/content/docs/unity/custom-srp/02-draw-calls.mdx) | 一回の描画呼び出しで形を描くよう指示する、SRP Batcher で描く前の準備を減らす、材質ごとの値を定数バッファーにまとめる、描画リストで同じ形をまとめて描く、透明さの境目で絵を切り抜く |
| [平行光で面の明るさと光沢を描く](../src/content/docs/unity/custom-srp/03-directional-lights.mdx) | 見える平行光から向きと色を取り出す、光と面の向きから受け取る光の量を求める、BRDF で広がる光と光沢を計算する、乗算済みアルファで光沢を残す |
| [平行光が落とす影を描く](../src/content/docs/unity/custom-srp/04-directional-shadows.mdx) | 光から見た距離をシャドウマップに残す、影の画像を一枚のアトラスに並べる、遠近で影の範囲をカスケードに分ける、比較する距離を少しずらして誤差を避ける、近くのマスでも比べて影の縁を柔らかくする |
| [光を先に計算して保存する](../src/content/docs/unity/custom-srp/05-baked-light.mdx) | 動かない光を先に計算して保存する、動かない面の光をライトマップに保存する、空間の測定点から動く物に光を渡す、大きな物の中に光を読む格子を置く、事前計算に使う材質の色を Meta パスで渡す、発光する面の光を焼き込みへ渡す |
| [保存した影と動く影を合わせる](../src/content/docs/unity/custom-srp/06-shadow-masks.mdx) | 直接光が通る割合を先に保存する、影の値を動く物の周りから読む、距離で保存した影へ切り替える |
| [距離で形を替え、周囲の景色を映す](../src/content/docs/unity/custom-srp/07-lod-and-reflections.mdx) | 画面での大きさに応じて形の細かさを選ぶ、二つの形に描く画素を分ける、周囲の六方向を撮って面に映す、面の粗さに合うぼかしの段を選ぶ、横から見る面の映り込みを強める |
| [複数のマップで質感を描く](../src/content/docs/unity/custom-srp/08-complex-maps.mdx) | 光を受ける前の地の色を画像から読む、一枚の画像の四つの成分を材質の設定に使う、地の色とは別の繰り返しで細かな模様を重ねる、面に沿う二方向と正面で矢印を表す |
| [点光源とスポットライト](../src/content/docs/unity/custom-srp/09-point-and-spot-lights.mdx) | 光源と面を結んで光が届く向きを調べる、光の強さを距離の二乗で割って弱める、光が進む向きから離れるほど弱める、物ごとに影響する光の番号を選ぶ |
| [点光源とスポットライトの影](../src/content/docs/unity/custom-srp/10-point-and-spot-shadows.mdx) | 位置を持つ光の影を一方向または六方向から描く、離れた物ほど小さく写す、遠近を付けた座標を最後の成分で割る |
| [描いた画像に光のにじみを重ねる](../src/content/docs/unity/custom-srp/11-post-processing.mdx) | 描き終えた画像を表示前に加工する、画面を覆う三角形で各画素を加工する、明るい所の色を周りへにじませる、小さくした画像を重ねて広いにじみを作る、にじみを取り出す明るさの境目を滑らかにする、中央を多く混ぜて周りをぼかす、小さい画像を周囲の色で滑らかに拡大する |
| [1を超える光を残して画面へ収める](../src/content/docs/unity/custom-srp/12-hdr.mdx) | 1を超える明るさを途中の画像へ保存する、小さな強い光がにじみに与えるちらつきを弱める、赤・緑・青から見た目の明るさを求める、元の光を減らしながら周囲へ散らす、大きな明るさを表示できる範囲へ収める |
| [画面の色を整えて雰囲気を作る](../src/content/docs/unity/custom-srp/13-color-grading.mdx) | 画面全体の色を整える、描いた画像の明るさを二倍や半分へ変える、基準の明るさからの差を広げる、白に見せる基準をそろえる、色合いと鮮やかさを変える、暗い所と明るい所を別々の色へ寄せる、赤・緑・青を混ぜ直して出力の色を作る、暗部・中間・明部を違う割合で調整する、入力の色に対応する出力を変換表から読む、大きな明るさまで変換表の範囲へ入れる |
| [複数のカメラの画像を分けて重ねる](../src/content/docs/unity/custom-srp/14-multiple-cameras.mdx) | 別々に描いたカメラの画像を最後に重ねる、描く物と照らす光を共通の目印で選ぶ |
| [粒の絵を動かして背景となじませる](../src/content/docs/unity/custom-srp/15-particles.mdx) | 並べた粒の絵を切り替えて動きを作る、カメラや壁に近い粒を距離に応じて薄くする、保存した背景をずらして粒の向こうをゆがめる |
| [描く画像の大きさを変える](../src/content/docs/unity/custom-srp/16-render-scale.mdx) | 表示先を保ち途中の画像の画素数を変える、大きく描いて縮め細かい段差を弱める、画像の一画素の幅をUVへ直す、近くの四画素を混ぜて画像の大きさを変える |
| [描いた画像の輪郭をなめらかにする](../src/content/docs/unity/custom-srp/17-fxaa.mdx) | 描いた画像の明暗から段差を選んで弱める、境目の判定に使う明るさを画像へ保存する、細かい形が限られた画素で段差に見える、近くの平均から色を混ぜる量を求める、境目の端を探して混ぜる量を決める |
| [Hex Map シリーズ（概要）](../src/content/docs/unity/hex-map/index.mdx) | — |
| [六角形の盤を作る](../src/content/docs/unity/hex-map/01-creating-a-hexagonal-grid.mdx) | 正六角形の外半径と内半径、半マスずれる行に行と列の番号を付ける、六角形を合計0の三つの数で表す、丸めた三つの数の合計を0へ戻す |
| [セルの色をつなぐ](../src/content/docs/unity/hex-map/02-blending-cell-colors.mdx) | 六方向の隣を両側からたどれるようにする、色を混ぜる範囲をセルの周りに絞る、二つのセルを二色の橋でつなぐ、三セルの間に三色の三角形を置く、方角で分担して境目の面を一度だけ作る |
| [高さと段々の斜面](../src/content/docs/unity/hex-map/03-elevation-and-terraces.mdx) | セルの標高、辺の高さの分類、横と縦を別々に進む段の補間、段と崖が同じ点で出会う角 |
| [規則的な形をゆがめる](../src/content/docs/unity/hex-map/04-irregularity.mdx) | ノイズ画像で頂点をずらす、色の模様でセル全体の高さをずらす、辺の三分割、ずらした端から角の境目を決める |
| [広い地図を区切る](../src/content/docs/unity/hex-map/05-larger-maps.mdx) | セルを区画に分ける、描き直す区画を予約してまとめる、カメラを支える親子の組、六角形の距離で塗る範囲を決める |
| [川を流す](../src/content/docs/unity/hex-map/06-rivers.mdx) | 川の入口と出口を対で記録する、辺の中央を下げて川底を掘る、川底の上に別の水面を張る、川の入口に合わせて水面の模様を動かす、メッシュ用のリストを借りて返す |
| [道をつなぐ](../src/content/docs/unity/hex-map/07-roads.mdx) | 道の有無を辺の両側に記録する、道の幅と中心を帯でつなぐ、川の形で道の中心を岸へ寄せる、道の端を位置ごとに薄くする |
| [水面と岸を作る](../src/content/docs/unity/hex-map/08-water.mdx) | 標高と水位から水面の高さを求める、水面の間を辺と角でつなぐ、岸までの割合で泡を描く、川の流れと岸の模様を注ぎ口で混ぜる、滝の下端を湖の水面で切る |
| [地形の飾り](../src/content/docs/unity/hex-map/09-terrain-features.mdx) | 地形の三点から飾りの候補点を求める、位置から同じ抽選値の表を読む、密度の境目から飾りの大きさを選ぶ、建物と畑と植物の候補を抽選値で比べる |
| [壁](../src/content/docs/unity/hex-map/10-walls.mdx) | 囲む印が違うセルの間へ壁を作る、辺の中間から両側へ壁の厚みを取る、壁の底を低い側から三分の一の高さへ下ろす、道と川の所へ壁の通り道を開ける、三セルの角をつなぎ壁の端を閉じる |
| [塔・橋・特別な建物](../src/content/docs/unity/hex-map/11-more-features.mdx) | 同じ高さの壁の角を選んで塔を置く、壁の根元を下げて上端を保つ、両岸の道から橋の位置と向きと長さを求める、特別番号でセルの中央を大きく使う |
| [地図の保存と読み込み](../src/content/docs/unity/hex-map/12-saving-and-loading.mdx) | 地形番号から共通の色を読み直す、一セルの値を十一バイトへ並べる、川の有無と方向を一バイトへまとめる、六方向の道を一バイトの欄へまとめる、全セルを確かめてから地図へ戻す |
| [地図の管理](../src/content/docs/unity/hex-map/13-managing-maps.mdx) | セルの列数と行数から区画を作る、操作を一つに絞るモーダル画面、保存形式の番号で地図の大きさを読み分ける、名前を選べる地図の一覧 |
| [地形の模様](../src/content/docs/unity/hex-map/14-terrain-textures.mdx) | 頂点のRGBを模様の配分に使う、同じ大きさの模様を重ねたテクスチャ配列、同じ面の頂点へ同じ三つの地形番号を渡す、地面を真上から測って模様を読む |
| [セルまでの距離](../src/content/docs/unity/hex-map/15-distances.mdx) | 三つの座標の差から六角形の歩数を数える、材質の印で地面の格子を切り替える、調べる候補を並べて隣へ探索を広げる、地形と道に合わせて一歩の費用を変える、費用が小さい候補から距離を確定する |
| [道筋を見つける](../src/content/docs/unity/hex-map/16-pathfinding.mdx) | 来たセルを覚えて目的地から道筋を戻る、使った費用と残りの見積もりで探索する、優先度の小さいセルを先に取り出す |
| [1ターンで進める距離](../src/content/docs/unity/hex-map/17-limited-movement.mdx) | ターンごとの移動枠で道筋を区切る、番号で今回の探索と調べ終わったセルを見分ける |
| [ユニットを置いて動かす](../src/content/docs/unity/hex-map/18-units.mdx) | ユニットといるセルを互いに記録する、ユニットの位置と向きを保存して戻す |
| [道筋に沿ってユニットを動かす](../src/content/docs/unity/hex-map/19-animating-movement.mdx) | 見つけた道筋をユニットへ渡す、辺の中点を二次ベジェ曲線でつなぐ |
| [見える範囲を霧で表す](../src/content/docs/unity/hex-map/20-fog-of-war.mdx) | セルを見ているユニットの数を数える、セルの値を画像の一画素に書く |
| [一度見た場所を覚える](../src/content/docs/unity/hex-map/21-exploration.mdx) | 一度見たセルを覚える、探索済みの印を保存する |
| [高さに合わせて視界を広げる](../src/content/docs/unity/hex-map/22-advanced-vision.mdx) | 表示の明るさを少しずつ変える、高さと最短距離で視界を決める、外周を探索できない帯にする |
| [陸を自動で作る](../src/content/docs/unity/hex-map/23-generating-land.mdx) | 近くのセルをひとかたまりずつ上げ下げする、水面をまたいだセルだけを数える、地図を作る乱数の出発点を指定する、負の高さも一バイトで保存する |
| [陸を分けて崖をならす](../src/content/docs/unity/hex-map/24-regions-and-erosion.mdx) | 陸を作り始める範囲を分ける、土を低い隣へ移して崖をならす |
| [水を巡らせて気候を作る](../src/content/docs/unity/hex-map/25-water-cycle.mdx) | 見えない水分を明るさで見る、地面の水分と雲の間で水を巡らせる、風と山の高さから雨陰を作る、今と次の二組で気候を更新する |
| [気候に合わせた土地と川](../src/content/docs/unity/hex-map/26-biomes-and-rivers.mdx) | 高く湿った場所から川を始める、低い方向を選びやすくして川を延ばす、行き止まりに水をためて湖を作る、南北の位置と高さから気温を求める、気温と水分の表から地形と植物を選ぶ |
| [東西をつなぐ地図](../src/content/docs/unity/hex-map/27-wrapping.mdx) | 地図の東端と西端を隣どうしにする、画面から遠い区画の列を反対側へ運ぶ、地図一周で同じノイズの値に戻る、地図の幅を足し引きして短い距離を選ぶ |
| [Mesh Basics シリーズ（概要）](../src/content/docs/unity/mesh-basics/index.mdx) | — |
| [頂点を並べて格子を作る](../src/content/docs/unity/mesh-basics/01-procedural-grid.mdx) | 格子の座標を頂点配列の番号へ直す、頂点を結ぶ順序で三角形の表を決める、UV と接線で模様と凹凸の向きをそろえる |
| [箱の角を丸めて模様を貼る](../src/content/docs/unity/mesh-basics/02-rounded-cube.mdx) | 側面の輪と上下の面で外殻の頂点を共有する、内側の箱から丸い表面の位置と法線を求める、三方向の面を分けて材料と格子の座標を選ぶ、箱とカプセルを重ねて丸い外形に当たり判定を付ける |
| [立方体の格子から球を作る](../src/content/docs/unity/mesh-basics/03-cube-sphere.mdx) | 立方体の外殻を正規化して球へ写す、解析的写像で球面の格子の密度をそろえる、球の中心と半径に当たり判定を合わせる |
| [押した球をへこませて戻す](../src/content/docs/unity/mesh-basics/04-mesh-deformation.mdx) | 元の位置と変形した位置と速度を頂点ごとに持つ、表面の外へずらした作用点から距離で力を弱める、バネ復元力と減衰で変形を収束させる、逆変換と一様スケールで変形の距離をそろえる、Input System のマウス位置から球を押す |
| [Marching Squares シリーズ（概要）](../src/content/docs/unity/marching-squares/index.mdx) | — |
| [空間を分けて16通りを三角化する](../src/content/docs/unity/marching-squares/01-partitioning-space.mdx) | 空間をチャンクとボクセル格子へ分ける、四隅の状態をビットマスクで16通りに分ける、ダミーのボクセルでチャンクの継ぎ目を結ぶ、ステンシルと入力でボクセルを塗りと消しで編集する |
| [頂点を共有し厳密な交点へ結ぶ](../src/content/docs/unity/marching-squares/02-sharing-and-crossing.mdx) | 一次元の行キャッシュでセル間の頂点を共有する、辺の交点座標と未交差の番兵値を一つの数で表す、平方根で円形ステンシルと辺の厳密交点を求める、チャンク境界をまたぐ交点をダミー補正でそろえる |
| [鋭い角を保つ](../src/content/docs/unity/marching-squares/03-staying-sharp.mdx) | 辺の交点に塗られた側の外向きの法線を記録する、二つの法線の内積で鋭い角かを判定する、二本の接線の交点を角の点にしてセル内に収める、対角のケースで輪郭の交差を調べて離すかつなぐかを選ぶ |
| [輪郭から立体的な壁を立ち上げる](../src/content/docs/unity/marching-squares/04-erecting-walls.mdx) | 上面と壁を別々のメッシュで組み立てる、交点ごとの奥と手前の頂点を四角形でつないで壁を張る、輪郭を進む向きで壁の表を外へ向ける、鋭い角で頂点の組を複製し壁の法線を分ける |
| [複数の色で塗り分けて境界を合わせる](../src/content/docs/unity/marching-squares/05-being-colorful.mdx) | ボクセルに塗りの種類を持たせ種類ごとにレンダラーを分ける、法線を番号の大きい状態から小さい状態へ向ける、4隅の状態を15通りのパターンへ振り分ける、状態の大小で法線をそろえ複数の色の合流点を求める、空いた隅に面した辺だけに半分の壁を立てる、平行に近い輪郭を角度の上限で見分けて対角をつなぐ |
| [Rendering シリーズ（概要）](../src/content/docs/unity/rendering/index.mdx) | — |
| [行列で点を動かす](../src/content/docs/unity/rendering/01-matrices.mdx) | 点の動かし方を抽象クラスにして差し替える、回転は掛ける順番で結果が変わる、4つ目の数を足して移動も行列で表す、複数の変換を1枚の行列にまとめる、奥行きで割って遠近を作る |
| [シェーダーの基礎](../src/content/docs/unity/rendering/02-shader-fundamentals.mdx) | 頂点の処理と画素の処理を分けて書く、頂点の値を画素へ混ぜて渡す、URP の HLSL でシェーダーを書く、画像を読む場所を掛け算と足し算でずらす、画像の端と拡大縮小の読み方を選ぶ |
| [テクスチャの合成](../src/content/docs/unity/rendering/03-combining-textures.mdx) | 細部の画像を掛け合わせて細かい模様を足す、色空間に合わせて中立の灰色をそろえる、遠くの細部をミップマップで灰色へ消す、割合の画像で複数の画像を塗り分ける、割合の画像は色の変換を外して読む |
| [最初の光](../src/content/docs/unity/rendering/04-the-first-light.mdx) | 法線を逆行列の転置でワールドへ移し長さを1に戻す、光の向きと法線の内積で拡散反射を求める、ハーフベクトルで鏡面反射のハイライトを作る、金属度で拡散と鏡面を配分して合計を1以下にする、URP の物理ベースの関数で光を計算する |
| [複数のライト](../src/content/docs/unity/rendering/05-multiple-lights.mdx) | シェーダーの共通部分をインクルードファイルに分ける、1回の描画の中で追加の光を順に足す、距離と円すいの角度で光を弱める、光に模様の画像を掛ける、頂点ライトと球面調和で安く光を足す |
| [凹凸表現（バンプマッピング）](../src/content/docs/unity/rendering/06-bumpiness.mdx) | 高さの画像の中心差分から法線を作る、法線を画像に保存して読み戻す、法線の x を R × A で読む詰め方に合わせる、細部の法線を Whiteout で重ねる、接線空間の法線をワールドの向きへ直す |
| [影（シャドウ）](../src/content/docs/unity/rendering/07-shadows.mdx) | 光から見た深さの画像と比べて影を決める、影を落とすパスで深さだけを書く、影を受ける形をキーワードで切り替える、バイアスでシャドウアクネを消す、距離で影の画像を分けて近くを細かくする、スポットライトと点光源の影をアトラスに描く |
| [反射（リフレクション）](../src/content/docs/unity/rendering/08-reflections.mdx) | 反射の向きで環境マップを読む、粗さでぼかしたミップの段を選ぶ、URP の関数で映り込みを間接光として足す、反射プローブで周りの景色を写し取る、ボックス投影で場所に合った映り込みにする、2つのプローブを重みで混ぜる |
| [複雑な材質](../src/content/docs/unity/rendering/09-complex-materials.mdx) | マテリアルのインスペクターを自分で描く、金属度を画像の R から読む、なめらかさの読み元をキーワードで選ぶ、発光を光の計算の後に足す、使う形だけを用意するキーワード |
| [さらに複雑な材質](../src/content/docs/unity/rendering/10-more-complexity.mdx) | 遮蔽の画像で間接光だけを暗くする、1枚の画像のチャンネルを役目ごとに読む、細部マスクで細部を付ける場所を決める、画像ごとにキーワードを付けて読まない画像を省く、複数のマテリアルを同時に編集する |
| [透明](../src/content/docs/unity/rendering/11-transparency.mdx) | α が小さい所を切り抜く、描画モードで描く順番と混ぜ方をそろえる、面の色を α で後ろと混ぜる、透ける物を遠い順に描き深さを書かない、拡散だけに α を掛けて反射を残す |
| [半透明の影](../src/content/docs/unity/rendering/12-semitransparent-shadows.mdx) | しきい値の表で影の画素を間引く、影の画像の細かさとぼかしで点の見え方が変わる、影の種類をマテリアルごとに選ぶ |
| [遅延シェーディング](../src/content/docs/unity/rendering/13-deferred-shading.mdx) | 光を後から画素ごとに足す Deferred、G バッファに光の材料を書く、透ける物は Deferred でも Forward で描く、Renderer Feature で G バッファを画面に出す |
| [霧](../src/content/docs/unity/rendering/14-fog.mdx) | 霧の3つの式で物の色が残る割合を決める、霧の遠さを深度か距離で測る、Deferred の霧は URP の霧のパスが掛ける |
| [遅延ライティング](../src/content/docs/unity/rendering/15-deferred-lights.mdx) | 光のパスを Renderer Feature で自分で足す、画面の位置と深度から世界の位置を作り直す、主光源の光と影を画素ごとに足す、点光源は光の届く球の中だけを照らす |
| [静的な光（ライトマップとライトプローブ）](../src/content/docs/unity/rendering/16-static-lighting.mdx) | 動かない物の光を前もって計算し画像に焼く、ライトマップに焼いた光を UV2 で読む、Meta パスで面の色と発光を焼く仕事に伝える、光の来た向きも焼いてでこぼこを残す、動く物に近くのライトプローブの光を混ぜる |
| [光を混ぜる（Mixed Lighting）](../src/content/docs/unity/rendering/17-mixed-lighting.mdx) | Mixed の光を焼く光と毎フレームの光の両方に使う、影マスクで影の距離の外の影を残す、焼いた光から動く物の影の分を引く |
| [リアルタイム GI と LOD](../src/content/docs/unity/rendering/18-realtime-gi-probe-volumes-lod-groups.mdx) | 跳ね返った光をゲーム中に計算し直す、発光の変化をリアルタイム GI に知らせる、長い動く物はプローブの光を1か所で受け取る、画面の高さで描く形を切り替える、切り替えの間の2つの形を点の間引きで混ぜる |
| [GPU インスタンシング](../src/content/docs/unity/rendering/19-gpu-instancing.mdx) | SRP Batcher はマテリアルの値を GPU に置いたままにして準備を減らす、同じ形とマテリアルの物を1回の命令でまとめて描く、インスタンスの番号で物ごとの値を表の行から読む、ゲームオブジェクトなしで行列の配列から描く |
| [視差](../src/content/docs/unity/rendering/20-parallax.mdx) | 高さと見る向きから読む UV をずらす、光線を少しずつ進めて高さの画像と交わる所を探す、最後の2点の間を直線や半分ずつの探索で詰める |
| [Advanced Rendering シリーズ（概要）](../src/content/docs/unity/advanced-rendering/index.mdx) | — |
| [平らな陰影とワイヤーフレーム](../src/content/docs/unity/advanced-rendering/01-flat-and-wireframe-shading.mdx) | 隣の画素との位置の差から三角形の向きを求める、三角形の3つの頂点をまとめて受け取る段を足す、重心座標と画素ごとの変化で辺に線を描く |
| [テッセレーション](../src/content/docs/unity/advanced-rendering/02-tessellation.mdx) | 三角形を GPU の上で細かく分ける段を足す、辺と内側の係数で分け方を決める、画面の上での辺の長さから係数を決める |
| [面の変位](../src/content/docs/unity/advanced-rendering/03-surface-displacement.mdx) | 高さの画像で頂点を法線の向きに動かす、影と深さのパスも同じように分けて動かす、視界の外の三角形を係数 0 で捨てる |
| [Bloom](../src/content/docs/unity/advanced-rendering/04-bloom.mdx) | Renderer Feature で URP の後処理の前に画面全体の絵を加工する、斜め4か所を読む箱形のぼかしで縮めて広げる、しきい値の手前から少しずつにじませる |
| [Depth of Field](../src/content/docs/unity/advanced-rendering/05-depth-of-field.mdx) | 深度とピントの距離からぼけの大きさを決める、円盤の上に並べた点を読んでボケを作る、手前と奥のぼけを分けて集め、元の絵と混ぜる |
| [FXAA](../src/content/docs/unity/advanced-rendering/06-fxaa.mdx) | URP の後処理の後に Renderer Feature を差し込む、明るさを α に入れ、緑だけで読む方法と比べる、縁に沿って歩幅を変えながら端を探す、URP の FXAA・SMAA・MSAA と比べる |
| [Triplanar Mapping](../src/content/docs/unity/advanced-rendering/07-triplanar-mapping.mdx) | 世界の位置を3つの向きから画像に映す、面の向きから3つの重みを決め、混ざる所の幅を変える、高さの画像で混ぜ方を変える、反対側の面で裏返る模様と法線を直す、上を向いた面だけ別の画像にする |
