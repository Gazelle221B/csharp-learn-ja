# C# 入門コース(週ごとの講義と課題)仕様

## 目的
ハーバード大学の CS50P(CS50's Introduction to Programming with Python)のように、「週ごとの講義 → その週の課題セット → 最終課題」で進む C# の入門コースを作る。
学習パス(get-started など)が「辞書のように調べて学ぶ」場所なのに対し、コースは「決まった順に進み、たくさん手を動かして解く」場所。

## 著作権の方針
- CS50P の教材は CC BY-NC-SA 4.0 だが、**講義・課題の文章、問題、コードは流用しない**。参考にするのは「週ごとに講義と課題がある」「自動チェックで合否が出る」「最後に自由制作」という進め方だけ。
- コースのトップと about ページで、CS50P(https://cs50.harvard.edu/python/)を「進め方の参考にしたコース」として紹介する。

## 構成
セクション slug は `course`、サイドバーの表示名は「C# 入門コース」。学習パスの一覧(トップのカード)にも載せる。

| 週 | slug | テーマ | 主な内容 |
|---|---|---|---|
| 0 | `week0` | 関数と変数 | 入力と出力、文字列の操作、数値、メソッドを作る、戻り値 |
| 1 | `week1` | 条件分岐 | if、switch 式、bool を返すメソッド |
| 2 | `week2` | 繰り返し | while、for、foreach、配列、List、Dictionary |
| 3 | `week3` | 例外 | try / catch、TryParse、正しい入力が来るまで聞き直す |
| 4 | `week4` | ライブラリ | 標準ライブラリの探し方、Math、Random(シード固定)、文字列の書式、System.Text.Json、NuGet パッケージ(ローカル実行の紹介) |
| 5 | `week5` | 単体テスト | テストとは何か、自分で小さな確認関数を書く、xUnit と `dotnet test`(ローカル実行の紹介)、テストしやすい書き方(入出力と計算を分ける) |
| 6 | `week6` | ファイル入出力 | File.ReadAllLines / WriteAllText、CSV を読む・書く、using |
| 7 | `week7` | 正規表現 | Regex.IsMatch / Match / Replace、グループ、入力の検証 |
| 8 | `week8` | オブジェクト指向 | クラス、プロパティ、コンストラクター、static、継承、record |
| 9 | `week9` | その他 | LINQ、ラムダ式、列挙型、パターンマッチング、async の入口 |
| — | `final-project` | 最終課題 | 自由制作の進め方、題材の例、提出前チェックリスト(ローカルで作る) |

各週:
- `src/content/docs/course/weekN/index.mdx`: **講義ノート**。frontmatter は学習パスのモジュールと同じ(`module`、`references`)。本文は、その週の内容を 1 本の流れで説明する(短い例を `<Run>` で動かしながら)。詳しい説明は既存の学習パスのページへリンクし、関係する図解(`<Viz>`)があれば再利用する。最後に「今週の課題」として課題ページの一覧。
- `src/content/docs/course/weekN/<problem>.mdx`: **課題 1 問 = 1 ページ**。1 週あたり 4〜6 問。易しい順に並べる。
- `src/content/docs/course/index.mdx`: コースの概要、進め方、週の一覧と進捗(`<PathProgress path="course" />`)、CS50P への謝意。

## 課題ページの形
```mdx
---
title: 小文字にする
description: …
sidebar:
  order: 2
problem:
  week: 0
  difficulty: やさしい | ふつう | むずかしい
---
import { Problem } from '../../../../components';

## 問題
(何を作るか。入力と出力の例。CS50P の課題のように、身近で少し楽しい題材にする)

## 実行例
(入力と出力のやり取りの例をコードブロックで 2〜3 個)

## ヒント
(箇条書き。答えそのものは書かない)

<Problem id="course-w0-lowercase" starter="course/week0/lowercase/starter.cs" solution="course/week0/lowercase/solution.cs" tests="course/week0/lowercase/tests.json" />
```

## テストケース(`code/course/weekN/<problem>/tests.json`)
```json
[
  { "name": "大文字だけの入力を小文字にする", "stdin": "HELLO\n", "expected": "hello\n" },
  { "name": "空白を含む入力", "stdin": "Hello World\n", "expected": "hello world\n" },
  { "name": "ファイルを読む", "files": { "data.csv": "name,score\nA,90\n" }, "expected": "A: 90\n" },
  { "name": "書き出したファイルの中身", "stdin": "...", "expected": "...", "expectedFiles": { "out.txt": "..." } }
]
```
- `name`: 日本語で、何を確かめるテストかが分かる文。合否一覧にそのまま出る。
- `stdin`(任意)、`files`(任意。実行前に作業フォルダに置くファイル)、`expected`(標準出力)、`expectedFiles`(任意。実行後のファイルの中身)。
- 比較は Exercise の採点と同じ正規化(改行コード、行末空白、最後の空行を無視)。
- 1 問あたり 3〜8 ケース。正常な入力、境界の値(0、空、最大)、間違った入力への対応を含める。
- 期待出力は、模範解答を実際に実行して作る(手で書かない)。

## `<Problem>` コンポーネント
- 問題のエディタ(初期コード)、「実行」(標準入力欄つき、自由に試す)、「チェック」(全テストを順に実行し、テストごとに ✓ / ✗ と名前を表示。✗ のものは期待と実際の差分を開ける)、「リセット」、「解答例を見る」(確認ダイアログ付き。全テスト合格後は確認なしで見られる)。
- 全テストに合格したら進捗に記録し、「この課題をクリアしました」と表示。課題一覧と週の講義ノートで、クリア済みの課題にチェックが付く。
- 書いたコードは課題ごとにブラウザに自動保存する(`localStorage`、読み書きは try/catch)。リセットで初期コードに戻す。
- ランナー API に `files` を追加する: `run(code, stdin, { files?: Record<string, string>, collectFiles?: string[] })`。実行前に仮想ファイルシステムの作業フォルダへファイルを置き、実行後に `collectFiles` で指定したファイルの中身を結果の `files` に入れて返す。実行ごとに作業フォルダを空にする。

## 検証
- `npm run verify`: 各課題の solution.cs を全テストケースで実行して合格すること(files は一時フォルダに置き、そこを作業フォルダにして `dotnet run`)。starter.cs はビルドが通ること。
- `npm run verify:browser`: 同じことをブラウザランナーで行う。
