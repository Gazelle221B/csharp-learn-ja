// 「1 冊しかない」だけを守り、「どこからでも使える」は付けない形です。
// コンストラクターが、もう 1 冊あるかを調べ、2 冊目を作ろうとしたら例外を投げます。
SiteBook book = new SiteBook();
Console.WriteLine($"1 冊目を作りました。予約帳を作った数: {SiteBook.Made}");

try
{
    SiteBook second = new SiteBook();
}
catch (InvalidOperationException e)
{
    Console.WriteLine($"2 冊目を作ろうとした: {e.Message}");
}
Console.WriteLine($"予約帳を作った数: {SiteBook.Made}");

class SiteBook
{
    static bool made; // もう 1 冊作ったか

    public SiteBook()
    {
        if (made) throw new InvalidOperationException("予約帳はもうあります");
        made = true;
        Made++;
    }

    public static int Made { get; private set; }
}
