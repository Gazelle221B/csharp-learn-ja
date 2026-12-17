int[] prices = { 120, 200, 350 };
string[] inputs = { "1", "x", "3", "9999999999" };

foreach (string text in inputs)
{
    try
    {
        int index = int.Parse(text);
        Console.WriteLine($"{text}: {prices[index]} 円");
    }
    // TODO: この位置に、2 種類の catch を書き足す
    //   数字に直せない文字: 「x: 数字ではない」の形で表示
    //   配列にない番号: 「3: 番号がない」の形で表示
    catch (Exception)
    {
        Console.WriteLine($"{text}: 失敗");
    }
}
