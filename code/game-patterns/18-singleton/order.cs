// 予約帳 SiteBook は、作るときに設定 CampSettings の区画の数を読みます。
// どちらも、はじめて Instance を使ったときに作ります(??= で、まだなければ作る)。
// 開く前に、天気の係が予約帳を見てしまうと、区画の数を 8 にする前に予約帳ができてしまいます。
Console.WriteLine("1. 天気の係が、雨の日に閉める区画を調べる");
Console.WriteLine($"   区画 7 はあるか: {SiteBook.Instance.Has(7)}");
Console.WriteLine("2. 区画の数を 8 にする");
CampSettings.Instance.Sites = 8;
Console.WriteLine($"3. 予約帳の区画の数: {SiteBook.Instance.Count}(設定は {CampSettings.Instance.Sites})");

class CampSettings
{
    static CampSettings? instance;

    CampSettings() { }

    public static CampSettings Instance => instance ??= new CampSettings();

    public int Sites { get; set; } = 4;
}

class SiteBook
{
    static SiteBook? instance;

    SiteBook()
    {
        Count = CampSettings.Instance.Sites; // 作るときの区画の数を写します
        Console.WriteLine($"   (予約帳を作りました。区画 {Count} つ)");
    }

    public static SiteBook Instance => instance ??= new SiteBook();

    public int Count { get; }

    public bool Has(int site) => site >= 1 && site <= Count;
}
