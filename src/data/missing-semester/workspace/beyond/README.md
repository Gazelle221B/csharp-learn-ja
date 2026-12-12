# Shop

買い物の合計に、割引きと送料を付けて計算する C# のライブラリです。

```csharp
Console.WriteLine(Price.Total([2000, 3000]));    // 4500(5000 円以上は 1 割引き)
Console.WriteLine(Price.WithShipping([1000]));   // 1500(3000 円未満は送料 500 円)
```

## 使い方

- `Price.Total(値段の配列)`: 合計を返します。5000 円以上なら 1 割引きにします。
- `Price.WithShipping(値段の配列)`: 割引きの後の合計が 3000 円未満なら、500 円を足して返します。
- 負の値段があると `ArgumentException` を投げます。

## 入れ方

使うプロジェクトのフォルダで、次のように参照を足します。

```bash
dotnet add reference ../Shop/Shop.csproj
```

## 確かめ方

```bash
bash check.sh
```

書き方の確認とテストが、順に動きます。直したい所を見つけたら、先に Issue で教えてください。
