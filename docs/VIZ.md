# 図解(ビジュアル解説)仕様

抽象的・難解な仕組みを、動かして見られる図解で説明する。読むだけでは分かりにくい「メモリの中」「時間の流れ」「データの流れ」「空間」を見せることが目的。

## 基本方針
- 図解は**段階ごとに進められる**ことを基本にする(前へ / 次へ / 再生・一時停止 / 最初から)。各段階に日本語の説明文(1〜2 文)を付け、図の下に表示する。自動再生だけの飾りアニメーションにしない。
- 2D は SVG(DOM 操作 + CSS transition / Web Animations API)。3D は Three.js(`three`)。それ以外のライブラリは原則足さない(足すなら理由を書く)。
- 1 つの図解 = 1 ファイル `src/viz/<group>/<id>.viz.ts`。`id` はサイト全体で一意(ファイル名がそのまま id)。
- `src/viz/index.ts` が `import.meta.glob('./**/*.viz.ts')` で全図解を遅延ロードできるようにする(登録表を手で編集しない)。

## モジュールの形
```ts
export interface VizContext {
  reducedMotion: boolean;                       // prefers-reduced-motion
  getTheme(): 'light' | 'dark';
  onThemeChange(cb: (t: 'light' | 'dark') => void): () => void;
}
export interface VizModule {
  title: string;                                // 図のタイトル(日本語)
  summary: string;                              // スクリーンリーダー向けの要約(aria-label)
  mount(el: HTMLElement, ctx: VizContext, props?: Record<string, unknown>): () => void; // 戻り値は後始末
}
export default { title, summary, mount } satisfies VizModule;
```
- 共通部品(段階プレーヤー、SVG ヘルパー、色の取得、Three.js の初期化と後始末)は `src/viz/_lib/` に置き、各図解から使う。

## 使い方(MDX)
```mdx
import { Viz } from '../../../components';
<Viz id="value-vs-reference" caption="代入でコピーされるのは値か参照か" />
<Viz id="code-trace" props={{ src: 'control-flow/03-loops/for-sum.cs', steps: [...] }} />
```
- `Viz.astro` はアスペクト比を保った枠を先に描き(レイアウトのずれを防ぐ)、画面に入ったら(IntersectionObserver)そのモジュールだけを読み込んで mount する。
- 新しく置く図には `caption` と読み上げ用の要約を付ける。`step-diagram` と `code-trace` では `props.summary` で図ごとの要約を指定できる。
- `step-diagram` は `rows` に箱を 1 行あたり 1〜4 個並べる。箱には `id`、`label`、必要に応じて `detail`、`tone` を指定する。`code` で詳細を等幅文字にし、`screen` で画面の見た目を再現する。`edges` は隣り合う行の箱の ID を `[出発点, 到着点]` の組でつなぐ。`steps` に各段階の `note`、注目する箱の ID を並べた `active`、必要に応じて表示を更新する `values` を渡す。`title` と `summary` は題材ごとに指定する。
- 学習パスの概要には `<PathLessonMap path="get-started" />` を使う。公開する教材の一覧と読む順番から、矢印でつないだリンクを作る。
- 用語集や参照ページで関係を一目で見比べる場合は `ConceptDiagram.astro` を使える。サーバー側で箱と矢印を描く静止図で、`step-diagram` と同じ `rows`・`edges` を受け取る。箱の CSS と配色も共用する。図が見せる内容を 1 文にした必須の `summary` を、キャプションと読み上げ用の説明に使う。

## 見た目と操作
- 色は Starlight の CSS 変数(`--sl-color-text`、`--sl-color-accent`、`--sl-color-gray-5` など)から取り、ライト・ダーク切り替えに追従して描き直す。値型・参照型・ヒープ・スタックなどの色の意味はサイト全体で統一する(`_lib/palette.ts`)。色だけで区別せず、ラベルや形でも区別する。
- 幅 320px〜本文最大幅で崩れないこと。スマホ幅で文字が 12px 未満にならないこと(viewBox の縮小で文字が小さくなりすぎるなら、幅に応じてレイアウトを切り替える)。
- ボタンはタップ領域 44px 以上、キーボードで操作でき、aria-label を持つ。説明文の領域は `aria-live="polite"`。
- `prefers-reduced-motion` のときは自動再生しない、移動アニメーションは瞬時に切り替える。
- 3D: 画面外とタブ非表示のときは描画ループを止める。devicePixelRatio は最大 2。スマホでページのスクロールを奪わないよう、カメラ操作(OrbitControls)は「視点を動かす」ボタンを押して有効にしたときだけにする(既定は自動でゆっくり回るか静止)。WebGL が使えないときは説明文と静止画相当の SVG を出す。
- 後始末(mount の戻り値)で、イベントリスナー・アニメーション・WebGL コンテキストをすべて解放する。

## 図解の一覧(第1期)
### C#(2D)
| id | 置き場所 | 見せるもの |
|---|---|---|
| `compile-pipeline` | get-started/01 | ソース → コンパイラ(Roslyn) → IL(DLL) → ランタイム(JIT) → 機械語、の流れ。各段階の中身(コード片・IL の一部・機械語のイメージ)を段階ごとに表示 |
| `int-bits` | get-started/04, 07 | 数値を入力すると `int`(32 ビット、2 の補数)のビット列を表示。+1 し続けて `int.MaxValue` を超えると負になる様子(桁あふれ)、`byte` / `long` の切り替え |
| `double-bits` | get-started/07 | `double` の符号・指数・仮数のビット表示。0.1 が正確に表せないこと、0.1 + 0.2 の結果、`decimal` との比較 |
| `code-trace` | control-flow 各所 | 汎用のステップ実行プレーヤー。props の `src`(code/ のファイル)と `steps`(`{ line, vars: {名前: 値}, out?: 追加出力, note?: 説明 }[]`)から、実行中の行のハイライト・変数表・出力欄を段階表示する |
| `step-diagram` | C# 各所・総合演習 | 箱、矢印、値の変化で、分岐やデータの流れを段階ごとに見せる汎用図解 |
| `call-stack` | control-flow/06 | 再帰(例: 階乗)でスタックフレームが積まれて戻る様子。各フレームの引数とローカル変数、戻り値が返っていく流れ |
| `array-index-range` | control-flow/04 | 配列の要素と添字。`^1`、`1..4`、`..^2` などを選ぶと該当範囲が強調され、結果の配列が下に出る(操作して試せる) |
| `list-capacity` | control-flow/05 | `List<T>` に Add していくと Count と Capacity が変わり、容量が足りなくなると倍の配列に引っ越す様子 |
| `dictionary-hash` | control-flow/05 | キー → ハッシュ値 → バケット、という流れ。衝突したときの様子、検索が速い理由 |
| `class-instance` | oop/01 | クラス(設計図)から複数のインスタンスがヒープに作られ、変数が参照で指す様子。同じインスタンスを 2 つの変数が指すと片方の変更がもう片方から見えること |
| `virtual-dispatch` | oop/06 | 基底型の変数から `virtual` メソッドを呼ぶと、実体の型のメソッドが選ばれる様子(メソッドテーブルを引くイメージ)。`new` による隠蔽との比較 |
| `value-vs-reference` | types/01 | スタックとヒープの図。`struct` と `class` それぞれで代入・メソッドへの受け渡し・`ref` を段階表示し、何がコピーされるかを見せる |
| `nullable-flow` | types/03 | `a?.b?.c ?? d` の評価を左から段階的に追い、どこで null になって打ち切られるかを見せる。入力(どこを null にするか)を切り替えられる |
| `closure-capture` | functional-and-linq/01 | ラムダ式が外側の変数を「値ではなく変数そのもの」で捕まえる様子。ループ変数のキャプチャで全部同じ値になる例と、その直し方 |
| `event-pubsub` | functional-and-linq/02 | 発行側と購読者の関係。購読(+=)・解除(-=)・発生(Invoke)で呼び出しが届く様子 |
| `linq-lazy-pipeline` | functional-and-linq/04, 05, 06 | `Where` → `Select` → `Take` のパイプラインを要素が 1 個ずつ流れる様子(遅延評価)。`ToList()` の位置で何が変わるか、複数回列挙すると元から流れ直すこと |
| `gc-mark-sweep` | async-and-resources/01 | ルート(スタックの変数・static)からたどれるオブジェクトに印を付け、たどれないものが回収される様子。世代(0/1/2)の簡単な説明 |
| `async-timeline` | async-and-resources/02 | 同期で順に待つ場合と、`await` で待つ間に他の仕事が進む場合の時間軸(ガントチャート)の比較。`Task.WhenAll` で並べたときの短縮。`await` の前後で処理が分割される(続きが後で再開される)様子 |
| `cancellation-flow` | async-and-resources/03 | `CancellationTokenSource` → token → 各非同期処理への伝わり方と、キャンセル要求後に処理が止まるまで |

### シェル(Missing Semester)
| id | 置き場所 | 見せるもの |
|---|---|---|
| `shell` | missing-semester/概要・01〜03 | 図に出す出力はすべて `src/data/missing-semester/sessions.json` に記録した本物の実行結果で、ページが `steps(id)` で読んで props に渡す。`kind` は `layers`(あなた・ターミナル・シェル・プログラムの間を文字が行き来する)、`tree`(フォルダの木の上で cd と ls がたどる道)、`redirect`(`mode: file` で `>`・`>>`・`<`、`mode: stderr` で 1 番と 2 番の出口の行き先)、`pipe`(パイプの段ごとの中身)、`env`(シェルの変数と子のプログラムに写る環境変数)、`path-search`(PATH のフォルダを左から探す)、`signals`(合図とジョブの状態)、`regex`(sed が当てた所に印)、`sort-uniq`(`sort | uniq -c | sort -nr` の段ごとの中身)、`awk-fields`(1 行を区切った `$1`〜と使う列) |
| `devenv` | missing-semester/04 | `sessions.json` の本物のビルド出力から知らせを読む(`tools-lib.ts` の `diagnostics` が 2 回出る警告を 1 つにまとめる)。`kind` は `lsp`(エディターと言語サーバーの間で、波線・説明・F12 の定義へ移動が行き来し、警告の行で実際に止まる)、`severity`(`.editorconfig` の none〜error の段と、error にしたときのビルドの失敗)、`silence`(同じ「入力なし」で、そのまま・`none` で知らせを消す・コードを直すの 3 通りの知らせと動いた結果。どれも記録から読む)、`format`(`dotnet format` が直した行を 1 行ずつ) |
| `vim` | missing-semester/05 | `vim/press.sh` で記録した画面(カーソルは `[ ]`)を読む。`kind` は `modes`(ノーマル・挿入・コマンドラインのモードと、`:q` が閉じない理由)、`motion`(記録したキーでカーソルがどこからどこへ動くか)、`operator`(`d`・`c` と動き・`i"`・`a(` が選ぶ範囲) |
| `debugging` | missing-semester/06 | 途中の値・例外の知らせ・時間を `sessions.json` の出力から読む。`kind` は `breakpoint`(止まるたびの変数と、通った配列の番号)、`stack`(例外の at の行を上から読み、コードの行に印)、`time-bars`(Stopwatch の 2 つの時間と判定、または `time` の real・user・sys。時間は例と断る)、`streams`(1 番と 2 番の出口の中身と、`2>` で変えた行き先。1 番は `2> /dev/null` の画面、2 番は `cat` したファイルから読む)、`log-levels`(LOG_LEVEL を変えた記録ごとに、出た行と出なかった行。段階の順と既定は `log.cs` から読み、記録が段階の決まりと合わなければ図を出さない)、`step-keys`(メソッドを呼ぶ行で F10 と F11 を押したときに止まる行と変数。画面の行は記録の 1 行目) |
| `git` | missing-semester/07 | `sessions.json` の本物の git の出力を読む。`kind` は `stages`(`git status` と `git commit` の出力から、ファイルが作業フォルダ・ステージ・記録のどこにあるか)、`objects`(`git cat-file -p` と `.git` の中の紙から、名前 → コミット → 木 → 中身とたどる)、`graph`(`git log --graph` の merge の前と後。Fast-forward なら名前の札が動くだけ、そうでなければ親が 2 つのコミット) |
| `shipping` | missing-semester/08 | 記録した dotnet の出力を読む。`kind` は `package`(`dotnet pack` → `.nupkg` の中身 → `dotnet add package` → 置き場)、`semver`(取り先の版と `--outdated`、版を上げるたびの大・中・小の変化とビルドの結果)、`publish`(フレームワーク依存と自己完結のファイル数と大きさ。大きさは `du` の例) |
| `security` | missing-semester/09 | 記録した出力を読む(乱数で変わる所は例と断る)。`kind` は `avalanche`(1 文字違いの SHA-256 を 2 文字ずつ並べて同じ所と違う所に印)、`entropy`(作り方ごとのビット数と当てるまでの年数)、`keys`(RSA と署名で、誰がどの鍵を持ち、何ができて何ができないか)、`kdf`(塩と回数は `kdf.cs` から、保存した鍵と打った文字から作った鍵は記録から読み、同じ所と違う所に印)、`aes`(文と鍵・nonce・印のバイト数は `aes.cs` から、暗号文と開けた結果は 2 回の記録から読む。暗号文は例と断る) |
| `quality` | missing-semester/10 | 記録した `dotnet test` などの出力を読む。`kind` は `red-green`(テストと直す前後の `Price.cs` を並べ、落ちたテストの期待と実際 → 直した行 → 通った数)、`coverage`(`Price.cs` の行ごとに、記録の `hits="0"` の行へ印を付け、テストを足す前と後の行の数を比べる)、`checks`(`check.sh` の `echo "N/M …"` の行から段を作り、記録の各回でどの段で止まったか、最後に CI の yml の行を並べる) |
| `agents` | missing-semester/11 | エージェントの動きは例のファイル、確かめた結果は記録から読む。`kind` は `loop`(`loop.txt` の 1 行ずつ、誰が何をしたかの履歴が伸び、最後の確認は記録の合否の数)、`context`(頼みの文・`AGENTS.md`・ファイルの文字数を棒で比べ、渡した物と渡していない物を分ける)、`review`(記録の `git diff --stat`・テストの数・`git restore` から、採用しない変更と採用する変更を並べる) |
| `beyond` | missing-semester/12 | 記録した Git と `dotnet run` の出力を読む。`kind` は `messages`(2 つのコミットの説明が「問題・直し方・ほかの案・影響」に答えているかを比べ、`git blame` の行から説明へたどる)、`issue-flow`(気付く → 小さくする → 原因 → Issue → 取り込みの順。Issue の見出しは `issue.md` から読み、取り込みの段は動かしていないと断る)、`review-comments`(`comments.txt` の 1 行ずつ、避けたい書き方とよい書き方を並べる) |
| `game-loop` | game-patterns/概要・01 | 数は `src/viz/game-patterns/model.ts` で、ページの C# の例(`code/game-patterns/01-game-loop`)と同じ手順で求める(`tools/game-patterns-model.test.mjs` が .out と突き合わせる)。`kind` は `cycle`(loop.cs の入力を見る・進める・描くを 1 周ずつ)、`machines`(`mode: naive` で machines.cs、`mode: fixed` で fixed-step.cs の 2 台を時間の帯で比べる。スライダーで遅い機械の 1 周の時間を変える)、`catch-up`(hiccup.cs の 1 周だけ重いときの取り戻しと上限。スライダーで重い周の時間を変える) |
| `update-method` | game-patterns/02 | 数は `model.ts` で、ページの C# の例(`code/game-patterns/02-update-method`)と同じ手順で求める。`kind` は `calls`(update-method.cs の Update を順に呼ぶ様子。`mode: forgot` で one-loop.cs)、`spawn`(`mode: crash` で burst-crash.cs の例外、`mode: pending` で pending.cs の born と RemoveAll)、`order`(order.cs の 2 つの並べ方での煙の高さ) |
| `double-buffer` | game-patterns/03 | 値は `model.ts` で、ページの C# の例(`code/game-patterns/03-double-buffer`)と同じ手順で求める。`kind` は `screen`(`mode: single` で torn.cs の描きかけ、`mode: double` で two-buffers.cs の front と back)、`lamps`(`mode: one-array` で lamps-one-array.cs、`mode: two-arrays` で lamps-two-arrays.cs の電飾の列)、`swap`(変数 front と back が指す配列だけが入れ替わる) |
| `command` | game-patterns/04 | 値は `src/viz/game-patterns/command-model.ts` で、ページの C# の例(`code/game-patterns/04-command`)と同じ手順で求める(`tools/game-patterns-model-4to7.test.mjs` が .out と突き合わせる)。`kind` は `bindings`(`mode: hardwired` で hardwired.cs の switch、省略で command.cs の辞書と付け替え)、`history`(undo-redo.cs の done と undone の 2 つの山)、`replay`(replay.cs の記録と、新しい花壇での再生) |
| `state` | game-patterns/05 | 値は `state-model.ts` で、ページの C# の例(`code/game-patterns/05-state`)と同じ手順で求める。`kind` は `flags`(flags.cs の旗 2 本の 4 通りの組み合わせ。`mode: enum` で enum-switch.cs の 1 つの値)、`machine`(`mode: enum` で enum-grows.cs の書き忘れ、省略で state-pattern.cs の様子のクラスと Exit・Enter)。電池の目盛りは 10 マス |
| `observer` | game-patterns/06 | 値は `observer-model.ts` で、ページの C# の例(`code/game-patterns/06-observer`)と同じ手順で求める。`kind` は `notify`(`mode: direct` で direct.cs の直接呼び出し、省略で observer.cs の一覧)、`lapsed`(lapsed.cs の登録・釣れた・終わり・解除の出来事ごとの一覧)、`during`(during.cs の List と foreach の例外と、event の呼び始めの一覧) |
| `event-queue` | game-patterns/07 | 値は `event-queue-model.ts` で、ページの C# の例(`code/game-patterns/07-event-queue`)と同じ手順で求める。`kind` は `queue`(`mode: immediate` で immediate.cs、省略で queue.cs、`mode: merge` で merge.cs。immediate 以外はスライダーで 1 フレームに出す数を 1〜3 に変える)、`chain`(`mode: until-empty` で chain.cs の前半、`mode: per-frame` で後半) |
| `component` | game-patterns/08 | 値は `src/viz/game-patterns/component-model.ts` で、ページの C# の例(`code/game-patterns/08-component`)と同じ手順で求める(`tools/game-patterns-model-8to12.test.mjs` が .out と突き合わせる)。`kind` は `ranch`(`mode: big` で big.cs、省略で parts.cs、`mode: message` で message.cs の牧場を 1 フレームずつ)、`order`(`mode: good` で order.cs の前半、`mode: bad` で後半を、部品を 1 つ呼ぶごとに) |
| `type-object` | game-patterns/09 | 値は `type-object-model.ts` で、ページの C# の例(`code/game-patterns/09-type-object`)と同じ手順で求める。`kind` は `kinds`(`mode: subclass` で subclass.cs の記号ごと、省略で type-object.cs のフレームごと)、`data`(省略で data.cs、`mode: parent` で parent.cs。スライダーで かたい の硬さを 1〜4 に変える)、`behavior`(behavior.cs の爆発と、読めない 回転) |
| `prototype` | game-patterns/10 | 値は `prototype-model.ts` で、ページの C# の例(`code/game-patterns/10-prototype`)と同じ手順で求める。`kind` は `stamp`(prototype.cs の棚の見本を with で写して置く)、`copy`(`mode: shallow` で shallow.cs の 1 本のリスト、`mode: deep` で deep.cs の写しごとのリスト)、`compare`(compare.cs の写した物と種類を指す物) |
| `subclass-sandbox` | game-patterns/11 | 値は `subclass-sandbox-model.ts` で、ページの C# の例(`code/game-patterns/11-subclass-sandbox`)と同じ手順で求める。`kind` は `stage`(`mode: direct` で direct.cs、`mode: sandbox` で sandbox.cs、`mode: rule` で rule.cs の舞台を芸ごとに)、`helpers`(helpers.cs の照明係と照明の動き) |
| `bytecode` | game-patterns/12 | 値は `bytecode-model.ts` で、ページの C# の例(`code/game-patterns/12-bytecode`)と同じ手順で求める。`kind` は `vm`(`mode: double`・`forward` で vm.cs の 2 つの並び、`mode: back` で ex1.cs を 1 命令ずつ。スタックを並べる)、`board`(board.cs のさいころごと。スライダーで位置 7 で積む数を 2〜4 に変える)、`guard`(guard.cs の 4 つの並びと見張りの理由) |
| `flyweight` | game-patterns/13 | 値は `src/viz/game-patterns/flyweight-model.ts` で、ページの C# の例(`code/game-patterns/13-flyweight`)と同じ手順で求める(`tools/game-patterns-model-13to17.test.mjs` が .out と突き合わせる)。`kind` は `tank`(`mode: copies` で copies.cs、`mode: shared` で shared.cs の絵の枚数。スライダーでメダカの数を 10〜80 に変える。`mode: swim` で shared.cs の後半、`mode: exercise` で ex2.cs の泳ぎ)、`shelf`(shelf.cs の変わり目の回、`mode: exercise` で ex1.cs の 10 回)、`pale`(readonly.cs の `mode: open` と `mode: own`) |
| `object-pool` | game-patterns/14 | 値は `object-pool-model.ts` で、ページの C# の例(`code/game-patterns/14-object-pool`)と同じ手順で求める。`kind` は `machine`(`mode: new` で new-each.cs、省略で pool.cs、`mode: forget` で forget.cs、`mode: exercise` で ex1.cs を 1 フレームずつ。棚の場所と貸している印を並べる)、`full`(full.cs の `mode: skip`・`oldest`・`grow`。スライダーで棚の数を 2〜4 に変える。`mode: exercise` で ex2.cs)、`stale`(stale.cs の前半、`mode: reset` で後半) |
| `data-locality` | game-patterns/15 | 値は `data-locality-model.ts` の置き場の模型(8 枠で 1 枚のプリント、机に 4 枚)で、ページの C# の例(`code/game-patterns/15-data-locality`)と同じ手順で求める。`kind` は `pages`(pages.cs を 4 枠ずつ。スライダーで何枠おきに読むかを 1〜8 に変える)、`rain`(`mode: class`・`struct` で rain.cs、`mode: wide`・`narrow` で columns.cs の 1 フレーム目を雨粒 1 個ずつ。机のプリントと枠の印を並べる)、`copy`(arrows.cs の `mode: class` と `mode: struct`) |
| `dirty-flag` | game-patterns/16 | 値は `dirty-flag-model.ts` で、ページの C# の例(`code/game-patterns/16-dirty-flag`)と同じ手順で求める。`kind` は `ranking`(`mode: naive` で naive.cs、省略で dirty.cs、`mode: forgot` で forgot.cs、`mode: exercise` で ex1.cs を 1 フレームずつ。点数・印・順位表と並べ直した回数)、`train`(`mode: eager` で parent.cs、`mode: self`・`spread` で spread.cs、`mode: exercise` で ex2.cs の気球。LocalX・WorldX・印と計算した回数) |
| `spatial-partition` | game-patterns/17 | 値は `spatial-partition-model.ts` で、ページの C# の例(`code/game-patterns/17-spatial-partition`)と同じ手順で求める。`kind` は `park`(16 × 16 マスの公園を子どもの位置ごとに。`mode: all` で all.cs、省略で grid.cs(スライダーで区画の大きさを 2・4・8・16 に変える。合計は size.cs)、`mode: own` で edge.cs の見落とし、`mode: exercise` で ex2.cs の 8 × 8 マスの広場)、`move`(move.cs の `mode: stay` と、省略で区画を移す形。4 × 4 の区画に、ハトのいる区画と入っている一覧を並べる) |
| `singleton` | game-patterns/18 | 値は `singleton-model.ts` で、ページの C# の例(`code/game-patterns/18-singleton`)と同じ手順で求める。`kind` は `book`(予約を 1 つずつ。`mode: two` で two-books.cs の 2 冊、省略で singleton.cs の 1 冊。予約帳ごとの中身と冊数を並べる)、`writers`(anywhere.cs の 3 晩。書き換えたクラス・まきの数・記録 History と、思っていた数との差)、`dice`(dice.cs のさいころを 1 回ずつ。スライダーで見回りが振る回数を 0〜3 に変えると、くじの当たりの回が変わる) |
| `service-locator` | game-patterns/19 | 値は `service-locator-model.ts` で、ページの C# の例(`code/game-patterns/19-service-locator`)と同じ手順で求める。`kind` は `desk`(locator.cs。登録してから岩・急流・ゴールが案内所に頼む。スライダーで登録する係を PadRumble・ScreenShake・NoRumble に替える)、`missing`(`mode: stop` で missing.cs の登録し忘れ、省略で null-object.cs の何もしない代役)、`wrap`(省略で logged.cs の記録係で包む形、`mode: test` で test.cs の書き留める係) |

ターミナルの画面は図解ではなく `src/components/ShellSession.astro` で描く(`figure.viz-figure` なので絵の面積に数える)。同じ記録を `npm run verify:missing-semester` が Git Bash で実行し直して照合する。

### Unity(3D・Three.js)
| id | 置き場所 | 見せるもの |
|---|---|---|
| `transform-hierarchy` | unity/basics/01 | 親子関係のある GameObject(時計の盤と針)。親を回すと子が付いて回ること、ローカル座標とワールド座標の違い、Euler 角の軸 |
| `graph-points` | unity/basics/02 | 立方体を並べて関数のグラフを作る様子。解像度(点の数)とスケールの関係、時間で動く sin 波 |
| `math-surfaces` | unity/basics/03 | Wave / MultiWave / Ripple / Sphere / Torus を切り替え、変形していく 3D 曲面。関数の式も表示。切り替え時のモーフ |
| `gpu-threads` | unity/basics/05 | CPU で 1 点ずつ計算する場合と、GPU でスレッドグループ(例 8×8)ごとに並列に計算する場合の比較(2D 図でよい)。ディスパッチ数 = 解像度 / 8 の切り上げ |
| `jobs-timeline` | unity/basics/06 | メインスレッドだけで計算する場合と、ジョブをワーカースレッドに分ける場合の時間軸比較。データの並び(AoS と SoA)の図 |
| `fractal-tree` | unity/basics/07 | 親から子へ一定の比率で縮小・回転しながら枝分かれする構造(深さを変えられる)。部品の数が深さに対して指数的に増えること |
| `mesh-steps` | unity/procedural-meshes/概要・01〜04 | props で頂点・三角形・法線・接線・UV を渡し、番号順の接続、面の向き、格子の共有や行のずれを段階ごとに比べる |
| `mesh-basics-grid` | unity/mesh-basics/概要・01〜02 | XY格子の20頂点と72インデックス、−Zへ向く時計回り配線、UVと接線の符号、サイズ(6,4,5)の外殻150頂点、内側の箱からの丸め、3サブメッシュと整数座標、中心を合わせた3個の箱と12本のカプセルを追う。`props.kind` は `overview`、`vertices`、`quad-winding`、`uv-tangent`、`cube-ring`、`inner-box-rounding`、`submeshes`、`colliders`。共通プレーヤーで段階を切り替え、幅に合わせてSVGを描き直す |
| `mesh-basics-sphere-deform` | unity/mesh-basics/概要・03〜04 | 立方体から球への単純正規化と解析的写像の比較、平方根の計算過程、共有外殻の3サブメッシュと球コライダー、作用点の `forceOffset` と逆二乗減衰、バネと `Mathf.Clamp01` 減衰の収束曲線、逆変換と一様スケールの換算をスライダーと段階プレーヤーで追う。`props.kind` は `cube-to-sphere`、`analytical-formula`、`sphere-submeshes`、`force-attenuation`、`spring-damping`、`uniform-scale` |
| `marching-squares-grid` | unity/marching-squares/概要・01〜02 | 2×2チャンク分割と逆順更新、全16ケースのビットマスクと−Z時計回り三角化、四角形と円形ステンシルの塗り消し比較、`rowCacheMin`/`rowCacheMax`/`edgeCache` の1次元頂点キャッシュ再利用、中点固定と `sqrt(r² − dy²)` による厳密交点をスライダーと段階プレーヤーで追う。`props.kind` は `overview`、`chunk-grid`、`cell-cases`、`stencil-brush`、`vertex-cache`、`edge-crossing` |
| `marching-squares-sharp-walls` | unity/marching-squares/概要・03〜04 | 交点の法線と接線の交点による鋭い角の判定、`ClampToCell` で収めた角の点とケース6・9の分離と結合、上面と壁のメッシュ分担と交点ごとの頂点の組、角で頂点を複製したときの壁の陰影をスライダーと段階プレーヤーで追う。`props.kind` は `hermite-normals`、`sharp-clamping`、`surface-wall-split`、`wall-normal-split` |
| `marching-squares-colors` | unity/marching-squares/概要・05 | 隅ごとに複数の状態を持つセルを15通りの同値パターンにまとめ、共有の交点と合流点（Feature*・CheckedFeature*・AverageNESW）、状態ごとのレンダラーが塗る範囲、空いた隅に面した辺だけに立つ AddFrom*・AddTo* の半分の壁を段階プレーヤーで追う。`maxParallelAngle` のスライダーで、平行な輪郭の判定 dot(n1, ±n2) > cos と、帯の外側を空と別の色にしたときの法線の反転・橋渡しとくびれの違いを比べる。`props.kind` は `multi-state-patterns`、`parallel-connection` |
| `rendering-matrices-shaders` | unity/rendering/概要・01〜02 | 頂点が行列とシェーダーを経て色になる流れ、3×3と4×4の行列の積と掛ける順番の比較、焦点距離を変えた正射影と透視投影、頂点の値の補間、Tiling・Offset と Repeat／Clamp、Point／Bilinear の混ぜ方とミップマップを、段階プレーヤーとスライダーで追う。`props.kind` は `overview`、`matrix-trs`、`projection`、`shader-pipeline`、`uv-tiling-offset`、`mipmaps-filtering` |
| `rendering-textures-lighting` | unity/rendering/03〜04 | 細部の画像と `unity_ColorSpaceDouble`（Gamma ×2、Linear ×4.59479）とミップマップの灰色への寄せ方、Splat Map の R・G・B と残り 1 − R − G − B の割合と合計が1を超えたときの崩れ、非一様な拡大縮小で法線に逆数（逆行列の転置）を掛ける理由、`dot(N, L)` とハーフベクトル H と鏡面の曲線、金属度と滑らかさによるエネルギー保存の配分、ローカル法線から金属の PBR までの5段階を、段階プレーヤーとスライダーで追う。`props.kind` は `detail-fade`、`texture-splatting`、`normal-transform`、`diffuse-blinn-phong`、`energy-conservation`、`lighting-stages` |
| `rendering-lights-bumpiness` | unity/rendering/05〜06 | 点光源の逆二乗 1 / d² と Range で 0 にする係数とその積・床の明るさ、Built-in の ForwardBase／ForwardAdd の描き重ねと URP の1パス（`LIGHT_LOOP_BEGIN`）と Forward+ の区画、頂点ライトの補間と球面調和の環境光（`props.focus` が `vertex-sh`）、ハイトマップの前進差分と中心差分から法線へ、法線の RGB への詰め方と DXT5nm・R × A の読み方、平均と Whiteout ブレンドの比較、tangent.w と `GetOddNegativeScale()` による従法線の向きを、段階プレーヤーとスライダーで追う。`props.kind` は `light-attenuation`、`multi-pass-vs-urp`、`height-to-normal`、`normal-packing`、`whiteout-blending`、`tangent-space` |
| `rendering-shadows-reflections` | unity/rendering/07〜08 | 光から見た深さの画像（シャドウマップ）に書いた深さと床の点の深さの比較と `shadowAttenuation`、斜めの光で画素が覚える深さと縞模様（シャドウアクネ）の割合、Depth Bias と Normal Bias × (1 − sin θ) のずれと URP の `SetGlobalDepthBias(1, 2.5)`、URP の既定のカスケードの区切りと範囲ごとに受け持つ奥行き、`reflect` による反射の向きと空のキューブマップの色、`PerceptualRoughnessToMipmapLevel` の段と2段の混ぜ方、ボックス投影で床の点から壁にぶつかる点と直した向きを、段階プレーヤーとスライダーで追う。`props.kind` は `shadow-map`、`shadow-acne`、`shadow-cascades`、`reflect-cubemap`、`roughness-mip`、`box-projection` |
| `rendering-materials` | unity/rendering/09〜10 | 回路の画像の6画素で、金属度の画像の R と、読み元（`Uniform`・`Albedo`・`Metallic`）の A × `_Smoothness` から決まるなめらかさ、光の計算の後に発光を足して画面で 1 に頭打ちになる値、遮蔽の画像の G と強さから求める `lerp(1, G, 強さ)` を環境光と映り込みにだけ掛けた合計、細部マスクの値で混ぜる細部の色と細部の法線の傾きを、段階プレーヤーとスライダーで追う。`props.kind` は `metallic-smoothness`、`emission-add`、`occlusion-indirect`、`detail-mask` |
| `rendering-transparency` | unity/rendering/11〜12 | 色の画像の A と `_Tint` の A から求めた α と `_Cutoff` を比べて捨てる画素と影、Fade（面の色 × α ＋ 後ろ × (1 − α)）と Transparent（拡散だけ × α、α' = 反射の割合 ＋ α × (1 − 反射の割合)）の混ざり方、透ける2枚の板を描く順番と深さの書き込みで変わる重なりの色、4 × 4 の Bayer の表のしきい値 (数 + 0.5) / 16 で間引く影の画素と暗さ、影の画像の細かさと Hard／Soft で変わる点の見え方を、段階プレーヤーとスライダーで追う。`props.kind` は `alpha-cutout`、`fade-vs-transparent`、`sort-zwrite`、`dither-pattern`、`shadow-filter` |
| `rendering-deferred` | unity/rendering/13〜15 | Forward（物ごとに Per Object Limit 4 までの光）と Deferred（物を G バッファに書いてから光を画素ごとに足す）の描く回数、GBuffer0〜3 に入る面の色・反射の割合 0.04 ＋ 0.96 × 金属度・法線・なめらかさ・間接光、霧の3つの式（Linear・e^(−0.83 × 濃さ × z)・e^(−(濃さ × z)²)）で残る割合と混ざった色、カメラを回したときの柱の深度と距離と霧の濃さ、自分の光のパスが1つの画素で読む G バッファ・深度から作り直す位置・光と影・GBuffer3 に足す色、点光源の届く球の手前と奥の面と照らす画素を、段階プレーヤーとスライダーで追う。`props.kind` は `forward-vs-deferred`、`gbuffer-layout`、`fog-curves`、`distance-vs-depth`、`deferred-light-flow`、`light-volume` |
| `rendering-baked-lighting` | unity/rendering/16〜18 | 物の UV2 を unity_LightmapST の大きさとずらす量でライトマップ1枚の中の場所に直す順番、2つのライトプローブの光を近さの割合で混ぜる計算、方向つきのライトマップの half Lambert（法線と光の来た向きの内積 × 0.5 ＋ 0.5 を平らな面の値で割る）とでこぼこの列、Lighting Mode と点の遠さと影を落とす物で影を影の画像・影マスク・ライトマップのどこから取るかの表、Subtractive が焼いた光から影の分を引いて影の色で止める4段階、光の強さに対する直接の光と焼いた跳ね返りとリアルタイム GI の跳ね返り、LOD の画面の高さの範囲・混ぜる割合 f・4 × 4 の点を LOD 0 と LOD 1 が分けて描く様子を、段階プレーヤーとスライダーで追う。`props.kind` は `lightmap-uv`、`probe-blend`、`directional`、`mixed-modes`、`subtractive`、`realtime-gi`、`lod-crossfade` |
| `rendering-instancing-parallax` | unity/rendering/19〜20 | SRP Batcher・GPU インスタンシング・物ごとの色のオンとオフで Unity が選ぶ描き方と、物の数に対する描く回数（1回に入る数は例の 250）、UnityPerMaterial が1組の入れ物か、インスタンスの数だけ行の並んだ表かと、番号で読む行、見る角度・高さ・Offset と Limited・Bias から求める UV のずれ（見る向きの成分、(高さ − 0.5) × 強さ、xy ÷ (z ＋ Bias)）、溝からタイルの壁へ上がる断面の上で光線を進める Raymarch・Interpolate・Search の止まる点と本当に交わる所との差を、段階プレーヤーとスライダーで追う。`props.kind` は `draw-paths`、`instance-table`、`parallax-offset`、`raymarch` |
| `advanced-rendering-geometry` | unity/advanced-rendering/概要・01〜03 | 頂点の法線を混ぜた陰影と三角形の法線の陰影、重心座標と `fwidth`・`smoothstep` で決まる線の色、係数 n での三角形の分け方と数（1, 6, 13, 24 …）、integer・fractional_odd・fractional_even の辺の区切り方、画面の上での辺の長さから決まる係数、高さの画像による頂点の変位と係数の関係、視界の外の三角形を捨てるときの余白を、段階プレーヤーとスライダーで追う。`props.kind` は `flat-normal`、`wire-barycentric`、`tess-factor`、`partition-edge`、`edge-length`、`displacement`、`culling-bias` |
| `advanced-rendering-post` | unity/advanced-rendering/04〜05 | Bloom で画像を半分ずつ縮めて広げる段の大きさと止まる所、斜め4か所を読む箱形のぼかしの重み（縮めるときは 4 × 4、広げるときは 1・2・1）、しきい値とやわらかいしきい値で残す明るさの曲線、Depth of Field の深度とピントの距離・範囲・ボケの大きさから決まる CoC、円盤の上に並べた 16 点・22 点と CoC による重み、元の絵とぼかした絵を混ぜる割合を、段階プレーヤーとスライダーで追う。`props.kind` は `bloom-pyramid`、`box-filter`、`bloom-threshold`、`coc-curve`、`bokeh-kernel`、`dof-combine` |
| `advanced-rendering-aa-triplanar` | unity/advanced-rendering/06〜07 | FXAA で真ん中と上下左右の明るさの差を2つのしきい値の大きいほうと比べて処理する画素を選ぶ所、重み 2 と 1 のまわりの平均から smoothstep と2乗で混ぜる量を決める所、階段の1段の縁に沿って歩幅を変えながら端を探し、近い端の距離と明るさの変わる向きから混ぜる量を決める所、Triplanar Mapping で面の向きの大きさから Offset・何乗か・合計で割る段を経て3つの重みを決める所、Offset と何乗かで2つの向きが混ざる角度の幅が変わる所、真上から見た箱の横の面で U の向きと外から見た右を比べ、裏返る面の符号を逆にする所を、段階プレーヤーとスライダーで追う。`props.kind` は `fxaa-contrast`、`fxaa-subpixel`、`fxaa-edge-search`、`triplanar-weights`、`triplanar-blend-curve`、`triplanar-mirror` |
| `mesh-steps` + `sphere-lesson-steps.ts` | unity/procedural-meshes/概要・05〜08 | `uvSphereSteps` は円筒から球と極・UV、`cubeSphereSteps` は立方体から球と時計回りの接続、`seamlessSphereSteps` は境界の番号の共有、`octasphereSteps` はひし形を折る境界と球への移動を SVG の段階図で見せる。概要用は `sphereOverviewSteps` |
| `mesh-steps` + `geodesic-lesson-steps.ts` | unity/procedural-meshes/概要・09〜10 | 球の表面をたどる角度、三角形の番号と法線・UV、正二十面体の帯と面の分割を段階ごとに比べる。概要用は `geodesicOverviewSteps` |
| `MeshPlates.astro` + `geodesic-plates.ts` | unity/procedural-meshes/概要・09〜10 | 格子の点の共用、同じ角度を分けた点、ひし形の行、二つの輪と帯の角の番号、帯の四面の境目、回転に使う辺を並べて、座標や式を見比べる |
| `noise-space` と `noise-lesson-steps.ts` | unity/pseudorandom-noise/概要・01〜04 | 番号から格子の位置を求め、形と模様の座標を分け、四隅の値と補間曲線、角からの矢印を段階ごとに見る。数字の受け渡しには `ConceptDiagram`、四点のハッシュには `step-diagram` を使う |
| `noise-space` と `noise-followup-steps.ts` | unity/pseudorandom-noise/概要・05〜07 | 絶対値で折る曲線、隣のマスの探索、三角形の角の選択と距離の重みを段階図で見る。層の重み、二番目の距離、三角形の寄与は `ConceptDiagram` で数を追う |
| `surface-steps` | unity/pseudorandom-surfaces/概要・01〜04 | 頂点の高さ、曲線の値と傾き、二方向の傾きと法線、補間と距離の微分、滑らかな最小値を実際の出力値で追う |
| `surface-space` | unity/pseudorandom-surfaces/概要・05〜06 | 球の半径、二本の接線、傾きの投影、粒子を置く高さ、坂を下る速度と90度回す速度を、完成版のテストで使う数で追う |
| `step-diagram` と `ConceptDiagram.astro` | unity/prototypes/概要 | 板の操作から球の反射・得点までと、屋上を走るゲームで開始・プレイ・終了が切り替わる順を追う |
| `paddle-square`、`minecomb-space` | unity/prototypes/01〜02 | 球の半幅から求める境界、接触時刻へ戻す計算、列の偶奇で変わる六近傍、0から広がる公開を追う |
| `runner-2-space`、`maze-2-steps` | unity/prototypes/03〜04 | 屋上の並び替え、通れる高さ、長押しの跳躍、通路で広がる匂い、匂いを手がかりに進路を選ぶ順を比べる |
| `serpensquares-space`、`match-three-space`、`bouncy-ball-steps`、`ConceptDiagram.astro` | unity/prototypes/05〜07 | タイルの入り口から次の入り口へ番号を渡す、交差した列の消去と得点から落下へ進む、画面の端をまたいだ距離と球の命中を具体的な数で追う |
| `tower-board-space` | unity/tower-defense/概要・01 | 5×5の盤面で列・行・配列番号を重ね、目的地から広がる距離と矢印、番号0を閉じ込める壁の取り消しを追う。`kind` は `overview`、`coordinates`、`breadth-first`、`rollback` |
| `tower-enemy-space` | unity/tower-defense/02 | 中心から境目への半マス移動、境目の受け渡し、四分円を曲がる時間と横へのずれで変わる半径を追う。`kind` は `boundaries`、`turns`、`offsets` |
| `tower-target-space` | unity/tower-defense/03 | 射程2.5に敵の半径0.125を足した境界、同じ相手を追い続ける条件、毎秒20の射撃で体力100が減る様子を追う。`kind` は `range`、`tracking`、`damage` |
| `tower-ballistics` | unity/tower-defense/04 | 射程3.5・砲口の高さ1から決めた初速で、水平距離3へ飛ぶ砲弾の位置を追う。爆発半径1.5と半径0.125の敵が重なる境界も比べる。`kind` は `flight`、`blast` |
| `tower-scenario-timing` | unity/tower-defense/05 | 小二体を0秒・0.5秒、大一体を1秒に出す二つの波へ、更新時間1.2秒を渡す。最後の敵を倒す・通す操作を切り替え、体力と敵の数から勝敗を追う。`kind` は `waves`、`outcome` |
| `tower-animation-timing` | unity/tower-defense/06 | 0.2秒の切り替えで二つの動きの割合を追う。到着と撃破を選び、登場・移動・退場・回収と狙い点の有効期間を比べる。`kind` は `blend`、`states` |
| `flow-overview` | unity/flow/概要 | 模様をゆがめる、模様の向きをそろえる、板自体を波打たせる、水を透かして底を見る、の四つを上と横から比べる |
| `flow-texture-distortion` | unity/flow/01 | 時刻を動かして、読む位置、二つの重み、折り返し時の飛び先、傾きから作る法線を比べる |
| `flow-directional-grid` | unity/flow/02 | 流れに向けた模様の座標、重なる四組の区画の重み、四分の一区画ずれた格子を比べる |
| `flow-waves` | unity/flow/03 | 一点の縦横の移動、波の向き、波を足す場所、格子の細かさを切り替える |
| `flow-water-optics` | unity/flow/04 | 水面と背景の距離の差、霧の割合、背景をずらす量、手前の物を拾ったときの読み直し、画素の中央への丸めを追う |
| `custom-srp-overview` | unity/custom-srp/概要 | カメラの範囲、4行4列の16個の物の命令のまとめ方、光を受ける面の向きという三つの仕事を切り替えて見る |
| `custom-srp-camera` | unity/custom-srp/01 | 上から見たカメラの範囲と候補から外れる物、板を横から見た不透明・空・半透明の描く順、重ねるカメラの色と距離の消去を追う。`kind` は `culling`、`ordering`、`clearing` |
| `custom-srp-draw-calls` | unity/custom-srp/02 | 完成例と同じ16個の物の描画命令と材料の準備を比べ、インスタンシングの共有条件、透明度0・0.25・0.5・1の画素の切り抜きと混色を見る。`kind` は `batcher`、`instancing`、`clipping` |
| `custom-srp-lighting` | unity/custom-srp/03 | 法線と光の角度0・60・90・120度から明るさ1・0.5・0・0を求め、傾いた面の法線、二つの色の光の寄与を比べる。`kind` は `diffuse`、`normal`、`multiple` |
| `custom-srp-shadows` | unity/custom-srp/概要・04 | 箱と床までの距離の比較、二つの光の八区画、距離36〜40の影の薄まり方、境目の深さの比較を追う。`kind` は `compare`、`atlas`、`distance`、`filter` |
| `custom-srp-baked-light` | unity/custom-srp/概要・05 | 光を保存する順、面が画像の区画を読む位置、動く物の周囲で光を測る点、光を焼く計算へ渡す材質の値を追う。`kind` は `bake`、`uv`、`probes`、`meta` |
| `custom-srp-shadow-masks` | unity/custom-srp/概要・06 | 近くと遠くで保存した影と毎フレーム描く影を使い分け、動く物が周囲の点から遮られる割合を読む流れを追う。`kind` は `distance`、`probes` |
| `custom-srp-lod-reflections` | unity/custom-srp/概要・07 | 画面で小さく映る形から部品を外し、切り替え中の二つの形で四画素を分ける。面で折り返した向きが周囲の画像に当たる所も追う。`kind` は `lod`、`dither`、`reflection` |
| `custom-srp-complex-maps` | unity/custom-srp/概要・08 | 一つの板で二枚の画像の繰り返しを比べ、板を回したとき基準と法線の向きがどう変わるかを追う。`kind` は `uv`、`normal` |
| `custom-srp-local-lights` | unity/custom-srp/概要・09 | Range 4の点光源から距離1・2・4の減衰と、スポットの中心から同じ距離の三点に届く光を追う。`kind` は `point`、`spot` |
| `custom-srp-local-shadows` | unity/custom-srp/概要・10 | 点光源が使う六方向、16区画の予約、90度の投影で同じ光の筋が同じ横位置へ写る透視除算を追う。`kind` は `atlas`、`faces`、`perspective` |
| `custom-srp-post-processing` | unity/custom-srp/概要・11 | 半透明まで描いた後の加工、256から128へ明るい所を取り出して64・32でぼかす段、32から64を経て元画像へ足す順、横9回・縦5回の読み取りを追う。`kind` は `frame`、`pyramid`、`blur` |
| `custom-srp-hdr` | unity/custom-srp/12 | 0.5・1・4の保存、五点の重み付き平均10÷45、加算とScatter 0.7の配分、Reinhardの0.333・0.5・0.8を追う。`kind` は `range`、`fireflies`、`scatter`、`tone` |
| `custom-srp-color-grading` | unity/custom-srp/13 | 露出の倍率、赤へ緑の半分を足す配合、暗部・中間・明部の割合、32³の3D LUTと4³の計算の組を追う。`kind` は `exposure`、`mixer`、`regions`、`lut` |
| `custom-srp-multiple-cameras` | unity/custom-srp/概要・14 | 二台を左右へ配置する画素数、乗算済みの色の最終合成、共通の印で選ぶ物と光、Render Textureをモニターへ渡す順を追う。`kind` は `viewport`、`blend`、`layers`、`lights`、`texture` |
| `custom-srp-particles` | unity/custom-srp/概要・15 | 一粒のRGBA、二つのコマの混色、カメラと壁までの距離、投影別の深度変換、背景を読むUVのずれを追う。`kind` は `color`、`flipbook`、`near`、`soft`、`depth`、`distortion` |
| `custom-srp-render-scale` | unity/custom-srp/概要・16 | 縦横倍率による画素数、カメラ別の倍率、UVでの一画素の幅、色の仕上げと混色の順、通常の補間、にじみの開始サイズを追う。`kind` は `area`、`camera`、`texel`、`order`、`interpolation`、`bloom` |
| `custom-srp-fxaa` | unity/custom-srp/概要・17 | 明るさを保存する場所、3×3の周囲との明暗差、混ぜる量、境目の向き、端までの距離、品質ごとの探索位置を追う。`kind` は `luma`、`threshold`、`subpixel`、`direction`、`edge`、`quality` |
| `hex-grid-space` | unity/hex-map/概要・01 | 外半径10・内半径8.660の角、横17.321・行15の配置と奇数行のずれ、列1・行2から立方体座標(0,−2,2)への変換、6枚18頂点の面、押した点(9,6)の丸め直しを段階ごとに追う。`kind` は `overview`、`radii`、`offset`、`cube`、`triangles`、`picking` |
| `hex-blend-space` | unity/hex-map/概要・02 | 六方向と反対向きの接続、0.75倍で残す中心、幅4.330の二色の橋、RGB三色の角と重心の各1/3、橋と角を一度だけ作る方向を追う。`kind` は `overview`、`neighbors`、`solid`、`bridge`、`corner`、`ownership` |
| `hex-terrace-space` | unity/hex-map/概要・03 | 高さ一段5、横と高さで異なる五区間の進み方、高さ番号の差0・1・2の橋、二斜面の角と崖の半分へ集める境界点を追う。`kind` は `profile`、`edges`、`corner` |
| `hex-irregular-space` | unity/hex-map/04 | 位置の0.003倍で画像を読む場所、試験値から強さ4と1.5で求める位置、0.8倍の六角形の辺の三分割、動かした崖の両端から求める境界点を追う。`kind` は `noise`、`subdivision`、`junction` |
| `hex-chunk-space` | unity/hex-map/05 | 5×5の区画と列6行7の区画内番号11、境目の変更を隣の区画へ知らせる順、半径2で19セルのブラシ、zoom 0・0.5・1の棒の長さと首の角度を追う。`kind` は `address`、`refresh`、`brush`、`camera` |
| `hex-river-space` | unity/hex-map/06 | 東の辺の五点とセル間の四枚の橋、高さ番号2の地表6・川底0.75・水面4.5、川幅のUと流れる方向のVを追う。`kind` は `edges`、`channel`、`uv` |
| `hex-road-space` | unity/hex-map/概要・07 | 東の辺の道幅4と横のUV、セルを渡る道の帯、まっすぐな川の岸へ寄せる道の中心を追う。`kind` は `strip`、`river` |
| `hex-water-space` | unity/hex-map/概要・08 | 水面Y=4.5を辺と角でつなぐ順、岸までの割合0〜1、湖の表面で止まる滝の下端を追う。`kind` は `surface`、`shore`、`waterfall` |
| `hex-feature-space` | unity/hex-map/09 | 三角形の三点の平均で求める候補X≈4.619、位置(−4,8)から表の番号767を読む順、判定値0.52と密度三段階で変わる飾りを追う。`kind` は `placement`、`hash`、`thresholds` |
| `hex-wall-space` | unity/hex-map/10 | 壁の中心X≈8.660・根元Y=1・高さ3・厚み0.75、辺の中央に空ける幅4の通り道、三セルの角と崖へ伸ばす形の頂点11個・三角形5枚を追う。`kind` は `cross-section`、`opening`、`corner` |

| `hex-more-features-space` | unity/hex-map/11 | 壁の根元0と上端4、塔の抽選E<0.5、両岸(0,0,0)と(6,0,8)から橋の中心(3,0,4)とZ倍率10/7、特別番号と川・道の優先順を追う。`kind` は `tower`、`bridge`、`special` |
| `hex-save-space` | unity/hex-map/12 | 地形番号から色を読む、一セル11バイトと形式番号4バイト、セル146の開始位置1610、NWの川133とE・Wの道18、全セル確認後の適用を追う。`kind` は `palette`、`layout`、`rivers`、`restore` |

| `hex-manage-space` | unity/hex-map/概要・13 | 20×15・40×30・80×60セルと5×5区画、22列で余る二列、地図を縮めた後の根元(600,400)から(337.750,210)への補正、形式1の先頭12バイトとセル146の開始1618を追う。`kind` は `sizes`、`chunks`、`camera`、`header` |
| `hex-texture-space` | unity/hex-map/概要・14 | 三角形の割合(0.5,0.5,0)と各1/3、画像番号の組(0,2,4)、段々一段目の割合(0.8,0.2,0)、XZ×0.02で読む位置、64×64画素の五層を追う。`kind` は `weights`、`indices`、`terraces`、`projection`、`array` |
| `hex-search-space` | unity/hex-map/15〜16 | 列3・行4から列7・行4の座標距離4、六辺の道の費用6と道なし四辺の20、六方向の候補、A*の見積もり、優先度の棚と鎖の移し替えを追う。`kind` は `coordinates`、`frontier`、`costs`、`relaxation`、`path`、`heuristic`、`buckets`、`change` |
| `hex-turn-and-unit` | unity/hex-map/17〜18 | 費用5の五歩目が累計29になる盤、枠をちょうど使い切る道、別の駒がいるセルを回る盤を追う。`kind` は `turns`、`boundary`、`units` |
| `hex-travel-and-fog` | unity/hex-map/19〜20 | 外径10のセルの中点と二次ベジェ曲線、接線、区間を越えた時間、視界人数2→1→0、半径3の37セル、番号13の画素中心UV、霧の配分を追う。`kind` は `reservation`、`midpoint`、`curve`、`tangent`、`clock`、`overlap`、`radius`、`pixel`、`blend`、`visionTravel` |

| `hex-exploration-vision` | unity/hex-map/概要・21〜22 | 一度見たセルのR・G、セル13の画素中心、未探索を避ける道、形式3の12バイト、0.25秒ごとのRの変化、見渡す高さと最短距離、20×15の盤の外周66セルを追う。`kind` は `memory`、`channels`、`route`、`save`、`transition`、`elevation`、`shortest`、`border` |
| `hex-land-generation` | unity/hex-map/概要・23〜24 | 陸を持ち上げる順、水面をまたぐ高さと残り枠、同じシードでの再生成、中心を選ぶ範囲、領域の間隔、土を移す前後の高さを追う。`kind` は `chunk`、`budget`、`seed`、`border`、`regions`、`erosion` |
| `hex-wrapping` | unity/hex-map/概要・27 | 全20列の東西と斜めの隣、三通りの座標で求める距離、5列ずつの組の移動、幅一セルで混ぜるノイズを追う。`kind` は `neighbors`、`distance`、`columns`、`noise` |
| `hex-climate-flow` | unity/hex-map/概要・25〜26 | 水面から六方向へ移る雲と水分、高さごとの雲の上限、河口と湖までのセル、行番号と高さによる温度を追う。`kind` は `water`、`shadow`、`river`、`basin`、`temperature` |

## 品質
- 内容が正確であること(例: スタックとヒープの説明は「概念モデル」であることを図のキャプションか説明文で断る)。
- 各図解は単独で開いて意味が分かること(説明文だけ読んでも流れが追える)。
- `viz-dev/`(開発用ハーネス)で、動かして操作する図(`*.viz.ts`)をすべて一覧表示・個別表示して確認できるようにする(サイトのビルドには含めない)。`.astro` で書いた図は、静的な図も含めて一覧に入らないので、ページ上で確かめる。
- `npm test` で全教材に図があるか確かめる。図を足したページが `tools/visual-pending.json` にあれば一覧から削除する。

## 本文に占める絵の面積

`npm run build` の後に `npm run verify:visual-ratio` を実行する。`tools/static-server.mjs` で `dist/` を GitHub Pages と同じ `/csharp-learn-ja/` に配信し、Playwright の Chromium で公開 HTML を開く。

- 対象は `.sl-markdown-content` の矩形。無いページは `main` の矩形を使う。本文の高さに、図を足した分の高さも含める。
- 自動生成された 404 のように本文の面積が 0 のページは割合を 0 と記録し、基準未満のページとして扱う。
- 絵は `img`、`svg`、`canvas`、`video`、`picture`、`.viz-figure`、地図の部品(`[data-knowledge-map]`、`[data-lesson-map]`、`[data-path-map]`)。幅 64px 未満、または高さ 48px 未満のものはアイコンとして除く。非表示のものも除く。絵が入れ子になっているときは、条件を満たす外側だけ数える。
- 絵の矩形を本文の矩形で切り取った面積の合計を、本文の矩形の面積で割る。`.viz-figure` は全体を 1 つの図として扱う。
- 図の中の `figcaption` と `p` は文字として数え、その面積を絵の面積から引く。`strong`、`span`、`code` などを使った図中の短いラベルは絵として数える。
- 幅 375px と 1280px、高さ 900px、ライトテーマ、動きを減らす設定で測り、小さい割合を採る。ページ末尾まで順にスクロールし、画像と図の読み込みを待つ。コードエディターの読み込みでも本文の高さが変わるため、その表示を待ってから測る。読み込みの失敗は検査の失敗として扱う。
- 基準は **0.30 以上**。結果は 3 割未満のページを割合の低い順に、両方の幅の割合と一緒に表示する。
- 未対応のページは `tools/visual-ratio-pending.json` の `pages` に公開 URL の相対パスで記す(例 `reference/keywords/`、トップは空文字)。一覧に無いページが基準未満なら失敗する。一覧にあるページが基準以上になった場合も、削除を促して失敗する。重複と存在しないページも失敗する。
- `map-content/` は地図ダイアログが取り込む HTML 部品で、単独の学習ページを持たない。`excluded` にこの理由を書く。エラーページを含む、ほかの単独ページは計測する。
- `--measure-only --json 保存先` を付けると、除外一覧の判定前の全計測値を JSON に保存できる。通常の検査と CI は除外一覧も検査する。

割合を満たす図にも、読者が失う理解を 1 文で説明できる役割が必要。意味のない余白、拡大、同じ図の繰り返し、本文・表・コードの画像化による面積の水増しは避ける。
