// キャンプ場の受付と売店が、それぞれ自分の予約帳を new で作ってしまった例です。
// 予約帳はキャンプ場に 1 冊のはずなのに、2 冊あると、同じ区画を 2 組に貸してしまいます。
Reception reception = new Reception();
Shop shop = new Shop();

reception.Take(3, "山田さん");
shop.Take(3, "川村さん"); // 売店でも、区画 3 の予約を受けた
reception.Take(5, "森さん");

Console.WriteLine($"予約帳を作った数: {SiteBook.Made}");
Console.WriteLine($"受付と売店は同じ予約帳を使う: {reception.Book == shop.Book}");

class SiteBook
{
    readonly Dictionary<int, string> guests = new Dictionary<int, string>();

    public SiteBook() => Made++;

    public static int Made { get; private set; }

    // 空いていれば予約して true、もう埋まっていれば false を返します。
    public bool Reserve(int site, string guest)
    {
        if (guests.ContainsKey(site)) return false;
        guests[site] = guest;
        return true;
    }
}

class Reception
{
    public SiteBook Book { get; } = new SiteBook(); // 受付の予約帳

    public void Take(int site, string guest) =>
        Console.WriteLine($"受付: 区画 {site} に {guest} → {(Book.Reserve(site, guest) ? "予約できた" : "もう埋まっている")}");
}

class Shop
{
    public SiteBook Book { get; } = new SiteBook(); // 売店の予約帳(2 冊目)

    public void Take(int site, string guest) =>
        Console.WriteLine($"売店: 区画 {site} に {guest} → {(Book.Reserve(site, guest) ? "予約できた" : "もう埋まっている")}");
}
