// static プロパティと、const / static readonly
Console.WriteLine(Shop.Name);
Console.WriteLine(Shop.TaxRate);
Console.WriteLine(Shop.Price(1000));

Shop.Name = "新装開店";
Console.WriteLine(Shop.Name);

Console.WriteLine(Ids.Next());
Console.WriteLine(Ids.Next());
Console.WriteLine($"最後に発行: {Ids.Last}");

static class Shop
{
    public const int TaxPercent = 10;               // コンパイル時に決まる定数
    public static readonly double TaxRate = TaxPercent / 100.0;   // 実行時に決まる

    public static string Name { get; set; } = "まるまる商店";

    public static int Price(int body)
    {
        return body + body * TaxPercent / 100;
    }
}

static class Ids
{
    private static int current = 100;

    // 外からは読めるが、書けるのはこのクラスの中だけ
    public static int Last { get; private set; }

    public static int Next()
    {
        current++;
        Last = current;
        return current;
    }
}
