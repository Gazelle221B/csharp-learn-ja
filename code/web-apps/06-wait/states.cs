foreach (int? result in new int?[] { null, 0, 2 })
{
    Console.WriteLine("取得中");
    int? count = await Task.FromResult(result);
    Console.WriteLine(count switch
    {
        null => "取得失敗 もう一度読む",
        0 => "商品なし",
        _ => $"{count}種類"
    });
}
