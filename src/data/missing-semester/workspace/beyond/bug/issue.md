# Math.Round で 2.5 を丸めると 2 になる

## 環境

- .NET SDK 10.0.405(`dotnet --version` の出力)
- Windows 11、Git Bash

## 期待したこと

2.5 を丸めると 3 になる。

## 実際に起きたこと

2 が出る。3.5 は 4 になる。

## 再現の手順

1. 次の 2 行だけのファイル min.cs を作る

   ```csharp
   Console.WriteLine(Math.Round(2.5));
   Console.WriteLine(Math.Round(3.5));
   ```

2. `dotnet run min.cs` を動かす
3. `2` と `4` が出る

## 試したこと

- 点数の平均を出すプログラム(average.cs)で気付き、関係ない行を外して上の 2 行にした
- 引数に `MidpointRounding.AwayFromZero` を渡すと、3 と 4 になった
