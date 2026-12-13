// 持ち主のキャンプ場 Camp が、予約帳を 1 冊だけ作り、係を作るときに渡します。
// 係の基底クラス Staff が予約帳を受け取り、係のクラスは基底クラスの道具 Reserve だけを使います
// (第11回のサブクラス・サンドボックスと同じ形です)。
Camp camp = new Camp();
camp.Reception.Take(3, "山田さん");
camp.Shop.Take(3, "川村さん");
camp.Reception.Take(5, "森さん");
Console.WriteLine($"予約帳を作った数: {SiteBook.Made}");

class Camp
{
    public Camp()
    {
        SiteBook book = new SiteBook(); // キャンプ場に 1 冊。ほかの所からは見えません
        Reception = new Reception(book);
        Shop = new Shop(book);
    }

    public Reception Reception { get; }
    public Shop Shop { get; }
}

abstract class Staff
{
    readonly SiteBook book;

    protected Staff(SiteBook book) => this.book = book;

    // 係のクラスが使う道具です。予約帳そのものは見せません。
    protected string Reserve(int site, string guest) =>
        book.Reserve(site, guest) ? "予約できた" : "もう埋まっている";
}

class Reception : Staff
{
    public Reception(SiteBook book) : base(book) { }

    public void Take(int site, string guest) =>
        Console.WriteLine($"受付: 区画 {site} に {guest} → {Reserve(site, guest)}");
}

class Shop : Staff
{
    public Shop(SiteBook book) : base(book) { }

    public void Take(int site, string guest) =>
        Console.WriteLine($"売店: 区画 {site} に {guest} → {Reserve(site, guest)}");
}

class SiteBook
{
    readonly Dictionary<int, string> guests = new Dictionary<int, string>();

    public SiteBook() => Made++;

    public static int Made { get; private set; }

    public bool Reserve(int site, string guest)
    {
        if (guests.ContainsKey(site)) return false;
        guests[site] = guest;
        return true;
    }
}
