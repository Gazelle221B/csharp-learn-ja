# C# ラーニング 仕様書

## 目的
「未確認飛行 C」(ufcpp.net)が扱う C# の範囲を、Microsoft Learn のように「短い単元・学習目標・演習・知識チェック」の形で学べる日本語教材サイトにする。
PC・タブレット・スマホのどれでも読みやすく、ブラウザだけで演習コードを実行・自動採点できること。

## 著作権の方針(必ず守る)
- ufcpp.net は All Rights Reserved。**本文・コード例・図・問題を転載・翻案しない**。扱うトピックの範囲と順序だけを参考にし、文章・例・演習はすべて新規に書く。
- GitHub Pages はリポジトリが private でもサイトは一般公開される前提で作る。
- サイトのフッターと「このサイトについて」で、ufcpp.net を「トピック構成の参考にした先行サイト」としてリンクで紹介する(内容の流用はしていない旨も書く)。

## 技術構成
- 静的サイト: Astro + Starlight(TypeScript)。`base: '/csharp-learn-ja'`、`site: 'https://gazelle221b.github.io'`。既定ロケールは `ja`(root)。
- 検索: Starlight 既定の Pagefind。
- エディタ: CodeMirror 6(C# のハイライトは `@codemirror/legacy-modes` の `csharp`)。Monaco はスマホで使いにくいので使わない。
- ブラウザ実行: `runner/` の .NET WebAssembly アプリ(Roslyn でコンパイルし、Web Worker 内で実行)。ビルド成果物は CI で `public/runner/` に置く(git には入れない)。
- デプロイ: GitHub Actions(`actions/deploy-pages`)。main への push で、.NET SDK 10 を入れて runner をビルド → `npm run verify` → `astro build` → Pages に公開。

## ディレクトリ
```
astro.config.mjs
src/content/docs/index.mdx                      トップ(ラーニングパス一覧)
src/content/docs/about.mdx                      このサイトについて・使い方
src/content/docs/<path>/index.mdx               ラーニングパスの概要とモジュール一覧
src/content/docs/<path>/<NN-module>.mdx         モジュール 1 ページ
src/components/                                 下記のコンポーネント
code/<path>/<NN-module>/<name>.cs               コード例・演習の解答・演習の初期コード
code/<path>/<NN-module>/<name>.out              期待される標準出力(任意。あれば検証で照合)
code/<path>/<NN-module>/<name>.in               標準入力(任意)
runner/                                         .NET WASM ランナー
tools/verify-code.mjs                           code/ の全 .cs を実際に実行して検証
docs/                                           仕様・カリキュラム・執筆ガイド
```

## モジュールページの frontmatter
Starlight の docs スキーマを拡張して、次のフィールドを受け付ける。ページ先頭(タイトルの下)に Microsoft Learn 風のカードとして自動表示する(`PageTitle` などのコンポーネント上書きで実装)。
```yaml
---
title: 変数と型
description: 1 文の説明(検索結果と OGP に使う)
sidebar:
  order: 4
module:
  minutes: 20            # 所要時間(分)
  level: 初級            # 初級 | 中級 | 上級
  objectives:            # 学習目標(3〜5 個)
    - 変数を宣言して値を代入できる
  prerequisites:         # 前提(任意。リンク可の markdown 文字列)
    - "[はじめてのプログラム](../03-hello-world/)"
---
```
所要時間とレベルを冒頭に出す。学習目標と前提は開閉できる。読み終えた位置に、完了を記録するボタンを置く。

## コンポーネント(MDX から使う)
すべて `src/components/index.ts` から import できるようにする。
```mdx
import { Run, Exercise, Quiz, Summary } from '../../../components';
```

### `<Run src="get-started/04-variables-and-types/declare.cs" />`
- `code/` 配下の .cs を読み込み、シンタックスハイライト付きの編集可能なエディタとして表示する。
- ボタン: 実行 / 元に戻す / コピー。`.in` があれば標準入力欄に初期値として入れる(入力欄は折りたたみ)。
- 実行結果パネルに標準出力・コンパイルエラー(行番号付き)・実行時例外を表示する。
- 本文中のコード片で、実行しなくてよいものは普通の ```` ```csharp ```` コードブロックを使う。

### `<Exercise id="vars-1" title="自己紹介を表示する" starter="…/ex1.starter.cs" solution="…/ex1.cs" hints={["ヒント1", "ヒント2"]}>問題文(markdown)</Exercise>`
- 問題文、エディタ(初期コード)、実行、**採点**(標準出力を `<solution>.out` と比較)、ヒントを1つずつ開く、解答を見る(確認ダイアログを挟む)、リセット。
- 採点: 改行コードを `\n` にそろえ、各行の末尾の空白と最後の空行を無視して完全一致。正解なら「正解」表示と進捗保存。不一致なら期待出力と実際の出力の差分(行単位)を表示する。
- `<solution>.in` があれば、その内容を標準入力として採点に使う。
- `id` はサイト全体で一意。進捗キーに使う。ページの中の目印は `exercise-<id>`。`id`・`title` の順に最初に書く(下の一覧を作るときに、この順で読み取る)。
- 解答を見てから正解した演習は、トップの「もう一度、自分で書く」から、読む順で最初の1問へ戻れる。解答を開かずに正解すると数が減り、残りがあれば、その場に「次の1問へ」を出す。ヒントを見ただけの演習は数えない。新しい保存はなく、`cslearn:exercise-mode:v1` の `helped` を読む。演習の一覧 `exercise-pages.json` はビルドで作り、`helped` が1問以上ある人だけが読み込む(`src/lib/retry-model.mjs`)。

### `<Quiz id="vars-quiz" questions={[{ q: "…", choices: ["…", "…", "…"], answer: 1, explain: "…" }]} />`
- 知識チェック。1問ずつ選択 → 「回答する」で正誤と解説を表示。全問終えたら得点と「もう一度」。間違えた問だけの解き直しも選べる。
- `q`・`choices`・`explain` の中の `` `code` `` はインラインコードとして表示する(簡易変換)。
- 一度の通し解答で全問正解したときに満点を保存する。別タブで進捗をリセットした後に、途中の正解を合算しない。

### `<Summary>`…markdown…`</Summary>`
- モジュール末尾の「まとめ」枠。

### 進捗
- 復習予定は `cslearn:review:v1` に保存する。間違えたら当日、正解したら翌日、その後は期日以降に正解するたびに 3 日後、7 日後へ進む。7 日後の復習にも正解したら予定から外す。手動のリセットで復習予定も消す。
- `localStorage` のキー `cslearn:v1` に `{ modules: {<slug>: true}, exercises: {<id>: true}, quizzes: {<id>: score}, problems: {<id>: true} }` を保存する。読み書きは try/catch で囲み、使えない環境でもページは正常に動く。
- トップとラーニングパスの概要ページに、パスごとの進捗バーを出す。
- ヘッダーかフッターに「進捗をリセット」を置く(確認ダイアログ付き)。

#### 保存キーの一覧(正本)
ブラウザに残す記録は、次の表がすべてです。「ファイル」の列は、記録を書き出すファイルに入れるかどうかです。キーを足すときは、この表と `src/lib/backup-model.mjs` の `includedKeys` か `excludedKeys` の両方に載せます。載せ忘れると `npm test` が失敗します。

| キー | 中身 | 書いている所 | ファイル |
| --- | --- | --- | --- |
| `cslearn:v1` | 完了したページ・演習・知識チェックの点・課題 | `progress.ts` | 入れる(`progress`) |
| `cslearn:exercise-mode:v1` | 演習ごとの `alone`(自分で書けた)か `helped`(見本を見て書けた) | `playground.ts` | 入れる(`exerciseModes`) |
| `cslearn:rewrite:v1` | 「自分で書く」の段ごとの結果。値は「自分で書けた」「見本を見て書けた」の文字そのもの | `rewrite.ts` | 入れる(`rewrite`) |
| `cslearn:review:v1` | 復習の段と期日(`v: 1` 付き) | `review-store.ts` | 入れる(`review`) |
| `cslearn:drill:v1` | 毎日5問の記録(`v: 1` 付き) | `drill-store.ts` | 入れる(`drill`) |
| `cslearn:last` | 再開位置(ページ id の文字) | `progress.ts` | 入れる(`lastPage`) |
| `cslearn:problem-code:<課題id>` | 課題で書きかけのコード | `playground.ts` | 入れる(`problemCode`) |
| `cslearn:ai:v1` | AI の接続先とモデル名 | `ai/settings.ts` | 入れない |
| `cslearn:ai:key:v1` | AI のキー(秘密) | `ai/settings.ts` | 入れない |
| `starlight-theme` | 明暗の選択 | `ThemeSelect.astro` | 入れない |
| `cslearn:return` | 戻る札(タブを閉じると消える) | `return-client.ts` | 入れない |

- `cslearn:progress`・`cslearn:reset`・`cslearn:review` は、画面どうしで「記録が変わった」と知らせる合図の名前です。記録ではないので、ファイルには入れません。
- `resetProgress()` は `cslearn:problem-code:*` を消しません。

#### 記録のファイル(書き出し・読み込み)
記録をファイルに保存して、別の端末で読み込めます。組み立て・検査・合わせ方は `src/lib/backup-model.mjs` にあります。ファイル名は `cslearn-kiroku-<日付>.json` です。

**画面**: 「このサイトについて」の「記録を保存する・移す」に置きます(`src/components/ProgressBackup.astro`、保存場所の読み書きは `src/lib/backup.ts`)。全ページのフッターには、そこへのリンクを1つだけ置きます。

- 画面に「設定に保存した AI のキーは入りません。書きかけのコードは、中に書いた名前なども、そのまま入ります。ファイルはこの端末に保存するだけで、どこにも送りません。」と書きます。about の本文には、書きかけのコードはリセットでは消えず、この端末のものがファイルより優先されることも書きます。
- 「記録をファイルに保存」でファイルをダウンロードします。長い書きかけのコードを入れなかったときは、その知らせも出します。
- 「ファイルから読み込む」でファイルを選ぶと、中身の数、壊れていて読み込まない項目の数、`importGuide`、毎日5問をどちらにそろえるかを出し、「読み込む」か「やめる」を選びます。ファイルの中身は文字としてだけ出し、HTML としては出しません。
- 中身の数には「自分で書く」で合格した段も数えます。
- 読み込む直前に、この端末の記録を読み直してから合わせます。書く保存欄のどれかが確認の画面を出したときから変わっていたら、または毎日5問のそろえる側が変わっていたら、何も書かずに「別の画面で記録が変わったので、もう一度確かめてください。」と出し、確認の画面を作り直します。`navigator.locks` がある環境では、2つのタブの読み込みが同時に走りません。
- 書く値をすべて決めてから書き、途中で書けなくなったら、書いた保存欄を元の値に戻して「この端末に記録を保存できませんでした。この端末の記録は元のままです。」と伝えます。戻すときは、先に新しく足した保存欄を消して場所を空け、それから元の値を書きます。ほかのタブが書き換えた保存欄には触れません。
- 先に選んだファイルの読み取りが遅れて返っても、後から選んだファイルの確認の画面やキャンセルを上書きしません。知らせの1文の場所は最初から置いておき、文だけを変えます。
- 書いた後は、開いている画面に「記録が変わった」と合図を出します(`cslearn:progress`・`cslearn:review`)。ほかのタブには、書いた保存欄の変化が届きます。リセットの合図は出しません。解きかけの知識チェックが最初からになってしまうためです。
- 合図を受けると、「自分で書く」の合格の表示を読み直します。課題のエディタは、開いてから書き換えていなければ、読み込んだ書きかけのコードを出します。書き換えていれば、エディタの方を残します。

```json
{
  "app": "csharp-learn-ja",
  "format": 1,
  "savedOn": "2026-12-21",
  "data": {
    "progress": { "modules": {}, "exercises": {}, "quizzes": {}, "problems": {} },
    "exerciseModes": { "vars-1": "alone" },
    "rewrite": { "get-started/04-variables-and-types/declare.cs#1": "自分で書けた" },
    "review": { "v": 1, "quizzes": {} },
    "drill": { "v": 1, "active": 0, "next": 1, "records": {}, "days": {} },
    "lastPage": "get-started/05-strings",
    "problemCode": { "course-w0-umbrella-tag": "…" }
  }
}
```

- `savedOn` は日付だけです。時刻は入れません。暦にない日付(`2026-02-31` など)は、日付なしとして読みます。
- ファイルに入れない保存欄は、AI の接続先とモデル名(`cslearn:ai:v1`)、AI のキー(`cslearn:ai:key:v1`)、明暗の選択(`starlight-theme`)、戻る札(`cslearn:return`)です。
- 書きかけのコードは、書いた本文がそのまま入ります。コードの中に書いた名前や文字も、ファイルに入ります。
- `format` は整数の版の番号です。どれかの記録の形を変えるときは、`format` を1つ上げ、`migrations` に「前の版から上げる変換」を1つ足します。古いファイルは、`1→2`、`2→3` と順に変換してから読みます。
- サイトより新しい版のファイルは読まず、「ページを読み込み直してから試してください」と伝えます。
- 版1の見本 `src/lib/fixtures/backup-v1.json` は消さずに置き続けます。昔のファイルが今も読めることを `npm test` で毎回確かめます。

**書き出すときの検査**: 書き出す前に、読み込むときと同じ検査を通します。保存したファイルは、必ず読み込めます。

- 書きかけのコードが 10万字を超える課題は、ファイルに入れず、「10万字を超える書きかけのコードは、ファイルに入れていません(この端末には残っています)。」と知らせます。黙って落としません。
- 実際に書く JSON が 1MB(UTF-8 のバイト数)を超えるとき、1つのまとまりが 10000 個を超えるとき、毎日5問の数(段ごとの終えた組数、日ごとの組数)が 100万を超えるときは、ファイルを作らずに、その理由を日本語の1文で返します。読み込むときに捨てる値を、黙って落とした書き出しはしません。
- この端末の保存欄に、JSON として読めない値(途中で切れたものなど)があるときも、ファイルを作らずに理由を返します。

**読み込むときの検査**

- `app` が `csharp-learn-ja` でないファイルは読みません。
- 大きさは 1MB まで、1つのまとまりの項目は 10000 個までです。復習の問(`review.quizzes[*].items`)、毎日5問の段(`drill.records`)と日ごとの数(`drill.days`)も、それぞれ 10000 個までです。超えたら読みません。この数は、まわりの形(`v` など)を確かめるより先に数えます。形が壊れていても、多すぎるまとまりは通しません。
- 項目を並べた形(配列)で書かれたまとまりも、同じく 10000 個までです。
- 毎日5問の日ごとの数は、ふだんと同じく直近7日分を読みます。ただし、時差で日付が1日先の端末で保存したファイルのために、読み込む日の翌日の分も残します。
- 毎日5問の数(段ごとの終えた組数、日ごとの組数)は 100万までです。超えた項目は捨てます。
- 項目ごとに、id と値の形を確かめます。形の合わない項目は捨てて、数だけ数えます(中身のない復習、サイトのページでない復習のページ、壊れた日ごとの数、既定に戻した毎日5問の今の段・次の段(`active`・`next`)も数えます)。1つの復習に壊れたページと壊れた問があれば、両方を数えます。
- 復習と毎日5問は、ページが使う `readReviewState` と `readBook` をそのまま通します。
- ページ id(完了したページ、復習のページ、再開位置)は `isPageId` を通します。リンクがサイトの外へ出ないようにするためです。
- id が `constructor` や `prototype` でも、ふつうの id として扱います。`__proto__` はどの id の形にも合わないので、必ず捨てます。
- 上限はファイルにだけかけます。この端末の記録は、多くても長くても、そのまま読みます。この端末の記録を読めないときは、読み込みをやめて、何も書き換えません。保存欄が無いのは「記録なし」ですが、値があるのに JSON として読めない(途中で切れたものなど)ときは、どの保存欄でも「読めない」として、書き込む前にやめます(`LocalUnreadable`)。

**合わせ方**: 読み込みは、ファイルの記録をこの端末の記録に足すだけです。この端末の記録は、毎日5問を除いて減りません。毎日5問は、進んでいる方の記録にそろえます。置き換えたいときは、「進捗をリセット」してから読み込みます。ただし、書きかけのコードはリセットでは消えないので、この端末に書きかけがある課題は、リセットしてから読み込んでも、この端末の書きかけのままです。

読み込む前の案内には、「読み込むと、ファイルの記録をこの端末の記録に足します。この端末の記録は、毎日5問を除いて減りません。毎日5問は、進んでいる方の記録にそろえます。」(`importGuide`)と、毎日5問をどちらにそろえるか(`backupSummary` の `drill` と `drillMessage`)を出します。

| まとまり | 決まり |
| --- | --- |
| 完了したページ・演習・課題 | どちらかで終えていれば、終えた扱い |
| 知識チェックの点 | 大きい方 |
| 演習・「自分で書く」の結果 | 「自分で書けた」を優先 |
| 復習の予定 | 片方だけにある問はそのまま。両方にあれば段が低い方、同じ段なら期日が早い方 |
| 毎日5問 | 進んでいる方をまるごと使う。合格した段階が多い方、同数なら終えた組数が多い方、それも同じならこの端末。ファイルの方を使うときは、この端末の解きかけの組と日ごとの数もファイルのものになる |
| 再開位置 | この端末のものを残す。無ければファイルのもの |
| 書きかけのコード | この端末に書きかけが無い課題にだけ入れる(この端末の書きかけは、10万字を超えていても「ある」と数える) |

- 復習は時刻を持っていないので、どちらが新しいか分かりません。迷ったら復習が1回増える方にします。
- 毎日5問は、途中の組の状態を混ぜると壊れるので、まるごと選びます。

## ランナー(runner/)
- .NET 10 の `wasmbrowser` 系プロジェクト(Blazor は使わない)。Roslyn(`Microsoft.CodeAnalysis.CSharp`)で、受け取ったソースを `OutputKind.ConsoleApplication`・`LanguageVersion.Latest`・`NullableContextOptions.Enable` でコンパイルする。
- 参照アセンブリは `Basic.Reference.Assemblies.Net100`(無ければ同等の手段)で埋め込む。WASM 上の webcil 化された実行時アセンブリは Roslyn の参照に使えないため。
- 暗黙の using: System, System.Collections.Generic, System.IO, System.Linq, System.Net.Http, System.Threading, System.Threading.Tasks(コンソールアプリの既定と同じ)。
- トップレベルステートメント、`static void Main`、`async Task Main`、トップレベルの `await` をすべて動かす。エントリポイントが `Task` を返すときは `.Wait()` せず await する(WASM は単一スレッドなのでデッドロックする)。
- `Console.Out` / `Console.Error` を差し替えて出力を集め、`Console.In` に標準入力文字列を渡す。
- **Web Worker 内で実行する**。無限ループ対策として、タイムアウト(既定 10 秒)で Worker を terminate し、次の実行時に作り直す。
- JS API(サイトはこれだけを使う): `public/runner/runner.js`(ES module)
  ```ts
  export function isSupported(): boolean;
  export function preload(): Promise<void>;          // 任意。初回ロードを先に始める
  export function run(code: string, stdin?: string, opts?: { timeoutMs?: number, onStatus?: (s: string) => void })
    : Promise<{
        ok: boolean;                 // コンパイル成功かつ例外なし
        stdout: string;
        stderr: string;              // 実行時例外は型名・メッセージ・行番号(取れれば)をここに
        diagnostics: { severity: 'error' | 'warning', id: string, message: string, line: number, column: number }[];
        timedOut: boolean;
        elapsedMs: number;
      }>;
  ```
- 初回はランタイムと Roslyn のダウンロードで時間がかかるので、`onStatus` で「C# 実行環境を読み込み中…」などの状態を返す。2回目以降はキャッシュを使って速くする。
- サイト側は `runner.js` の読み込みに失敗したら、「この環境ではブラウザ実行できません。コピーしてローカルで `dotnet run` してください」と案内を出し、コピーボタンだけを残す(サイトは壊れない)。

## 見た目と使いやすさ
- アクセント色は .NET の紫系(#512BD4 前後)。ライト・ダーク両対応。
- 日本語の本文は行間 1.8 前後。フォントは OS 標準の日本語ゴシック(Hiragino Sans, "Noto Sans JP", "Yu Gothic UI", Meiryo, sans-serif)。コードは等幅(Cascadia Code, Consolas, "BIZ UDGothic", monospace)。
- **スマホ**: エディタと入力欄の文字サイズは 16px 以上(iOS の自動ズームを防ぐ)。タップする操作は原則 48×48 CSS px 以上。エディタ内の長い行は表示だけ折り返す。大きな表・コード・図は枠内で横に動かせるようにし、ページ全体は横スクロールしない。演習のボタンは折り返して並べる。
- **タブレット**: 768〜1024px で本文幅を読みやすく保つ。
- 本文の最大幅は 1 行 40 字前後になる程度に抑える。
- キーボード: エディタで Ctrl/Cmd+Enter で実行。Tab は 4 スペース。Esc でエディタからフォーカスを外せる(フォーカストラップにしない)。
- アクセシビリティ: ボタンに aria-label、正誤は色だけでなく文字とアイコンでも示す。

## 検証(`npm run verify`)
- `code/` 配下の全 `.cs` について、`.starter.cs` 以外をすべて実行する。1 つずつビルドすると CI の制限時間に収まらないので、`tools/exercise-batch.mjs` でまとめてコンパイルし、できた `.dll` を 1 つずつ別のプロセスで動かす。
  - `.NET 10` の file-based app (`dotnet run <file>`)に合わせるもの: コンパイラーと参照、暗黙の using(コンソールアプリと同じ)、`#if` の記号、nullable、ソースジェネレーター、既定でエラーになる分析、SDK が足す属性(`TargetFramework` と `AssemblyInfo`)、実行時の設定(`runtimeconfig.json`)。
  - わざと違うままにしているもの: アセンブリ名は `j0` のような内部の名前になる。`AssemblyInformationalVersion` に Git のコミット番号が付かない。警告は表示しない。コンソールの入出力は UTF-8 にそろえる。
  - `#!` で始まるファイル、`#:` の行があるファイル、`.local.csproj` は、まとめずに `dotnet build` と `dotnet run` を使う。
- `.out` があれば出力を比較し、不一致は失敗。`.in` があれば標準入力に渡す。
- `.starter.cs` はコンパイルが通ること(未完成の `// TODO` があってよいが構文エラーは不可)だけを確認する。
- MDX 中の `src=` / `starter=` / `solution=` が指すファイルが実在することも確認する。
- 並列実行し、失敗の一覧を最後にまとめて出す。CI で必須。
