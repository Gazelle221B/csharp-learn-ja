// Dictionary<TKey, TValue>: キーから値を引く辞書。
var stock = new Dictionary<string, int>();
stock["りんご"] = 10;       // 追加(同じキーなら上書き)
stock["みかん"] = 4;
stock.Add("ぶどう", 7);     // Add は同じキーがあると例外になる

Console.WriteLine($"りんごの在庫: {stock["りんご"]}");
Console.WriteLine($"種類: {stock.Count}");

stock["りんご"] += 5;        // 値の更新
Console.WriteLine($"りんごの在庫(更新後): {stock["りんご"]}");

// 存在しないキーを [] で読むと例外。TryGetValue なら安全。
if (stock.TryGetValue("もも", out int peach))
{
    Console.WriteLine($"ももの在庫: {peach}");
}
else
{
    Console.WriteLine("もも は登録されていません");
}

if (stock.TryGetValue("みかん", out var orange))
{
    Console.WriteLine($"みかんの在庫: {orange}");
}

Console.WriteLine($"ぶどうはあるか: {stock.ContainsKey("ぶどう")}");
stock.Remove("ぶどう");
Console.WriteLine($"削除後の種類: {stock.Count}");

// 一組ずつ取り出すと、Key で商品名、Value で在庫数を読める。
foreach (var item in stock)
{
    Console.WriteLine($"{item.Key}: {item.Value}");
}
