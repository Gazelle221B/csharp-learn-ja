// 予約帳 SiteBook を 1 冊だけにします。
// コンストラクターを private にして外から new できなくし、
// static のプロパティ Instance で、どこからでも同じ 1 冊を使えるようにします。
Reception reception = new Reception();
Shop shop = new Shop();

reception.Take(3, "山田さん");
shop.Take(3, "川村さん");
reception.Take(5, "森さん");

Console.WriteLine($"予約帳を作った数: {SiteBook.Made}");
Console.WriteLine($"受付と売店は同じ予約帳を使う: {reception.Book == shop.Book}");

class SiteBook
{
    readonly Dictionary<int, string> guests = new Dictionary<int, string>();

    // 約束 1: 1 冊しかない。private なので、このクラスの外では new SiteBook() と書けません。
    SiteBook() => Made++;

    // 約束 2: どこからでも使える。static なので、SiteBook.Instance と書けば届きます。
    public static SiteBook Instance { get; } = new SiteBook();

    public static int Made { get; private set; }

    public bool Reserve(int site, string guest)
    {
        if (guests.ContainsKey(site)) return false;
        guests[site] = guest;
        return true;
    }
}

class Reception
{
    public SiteBook Book => SiteBook.Instance;

    public void Take(int site, string guest) =>
        Console.WriteLine($"受付: 区画 {site} に {guest} → {(Book.Reserve(site, guest) ? "予約できた" : "もう埋まっている")}");
}

class Shop
{
    public SiteBook Book => SiteBook.Instance;

    public void Take(int site, string guest) =>
        Console.WriteLine($"売店: 区画 {site} に {guest} → {(Book.Reserve(site, guest) ? "予約できた" : "もう埋まっている")}");
}
