# C# 14 / .NET 10 WASM ランナー (`runner/`)

ブラウザの Web Worker 内で .NET 10 WebAssembly + Roslyn (`Microsoft.CodeAnalysis.CSharp`) を動かし、C# 14 コードをコンパイル・実行するためのランナーです。

## ビルド方法

リポジトリ直下で実行します（.NET 10 SDK があれば `wasm-tools` ワークロード不要でビルドできます）。

```bash
bash runner/build.sh
```

成功すると、リポジトリ直下の `public/runner/` に成果物が出力されます（入口は `public/runner/runner.js`）。

## テストページでの手動確認手順

1. ランナーをビルドします。
   ```bash
   bash runner/build.sh
   ```
2. リポジトリ直下で静的サーバーを起動します。
   ```bash
   npx serve .
   ```
3. ブラウザで `http://localhost:3000/runner/test/` を開きます。
4. 「全ケースを実行」ボタン、または各テストケースのボタンを押して結果がすべて `PASS` になることを確認します。

## Playwright による自動確認 (E2E)

ビルド後に次を実行します。ローカルに静的サーバー（`/csharp-learn-ja/` サブパス付き）を立て、全テストケースとキャッシュ動作を自動検証します。

```bash
npx --yes --package=playwright node runner/test/e2e.mjs
```
