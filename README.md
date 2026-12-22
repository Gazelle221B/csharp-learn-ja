# C# ラーニング(csharp-learn-ja)

C# 14 / .NET 10 を、短いモジュール・ブラウザ実行できる演習・知識チェックで学ぶ日本語教材サイト。
PC・タブレット・スマホのどれでも読めて、その場でコードを動かせる。

- サイト: https://gazelle221b.github.io/csharp-learn-ja/
- 仕様: [docs/SPEC.md](docs/SPEC.md) / カリキュラム: [docs/CURRICULUM.md](docs/CURRICULUM.md) / 執筆ガイド: [docs/STYLE.md](docs/STYLE.md)

トピックの範囲と順序は「未確認飛行 C」(https://ufcpp.net/study/csharp/)を参考にしています。本文・コード例・演習はすべて独自に書き下ろしたもので、同サイトの内容は転載していません。

初めて学ぶときは、トップから最初の単元を開き、コードの「実行」を押します。続きを読みたいときは、同じブラウザでトップの再開先を開きます。間違えた設問はその場で解き直せます。日を空けて復習する問題があると「今日の復習」が出ます。

[毎日5問の C#](https://gazelle221b.github.io/csharp-learn-ja/drill/) では、数字の表示からクラスまで、全50段階を自分のペースで練習できます。1段階に5問ずつ4組あります。最初の確認で開始位置を選び、見本、答え合わせ、解き直し、後日の復習の順に進みます。印刷するときは組を選び、必要なら解説も付けられます。

[学習パスと単元の構成](docs/CURRICULUM.md) · [画面の検査手順と結果](docs/READABILITY.md) · [知識マップと用語集の作り方](docs/NAV.md)

## 手元での検証

Node.js の下限は `package.json` の `engines` を参照してください。C# の実行検証には .NET 10 SDK、ブラウザでの検証には Playwright の Chromium と公開用にビルドしたランナーを使います。環境の準備とコマンドの順番は [Pages のワークフロー](.github/workflows/deploy.yml) にそろえます。

変更を作ってから公開するまでの流れと、手元で回す検査の選び方は [進め方](docs/WORKFLOW.md) にあります。

- `npm test` で学習データ、進捗、復習、図解、検査ツールの単体テストを実行します。
- `npm run verify` でコードと期待出力を、`npm run verify:database` で SQL の例を確かめます。
- `npm run build` 後に `npm run verify:study` と `npm run verify:review` で学習の操作を再現します。
- `npm run verify:drill-code` で「毎日5問」の全問を実行し、`npm run verify:drill` で開始位置の確認から解き直し、印刷、復習までを試します。
- `npm run verify:readability` は代表画面、`npm run verify:readability -- --workshops` は実習の全単元と追補したページも測ります。
- `npm run verify:readability -- --all --report reports/site.json` は全ページを測ります。`npm run verify:visual-ratio` は本文に占める図や画像の面積を調べます。
- `npm run check:concepts -- --strict` で、導入前の書き方が例題に紛れていないかを検査します。本文の候補は、前後の説明を人が読みます。
