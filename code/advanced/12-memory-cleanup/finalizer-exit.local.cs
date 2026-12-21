Lend();
Console.WriteLine("最後の行");

static void Lend()
{
    // 作ってすぐ、どこからもたどれなくなる
    _ = new Ticket();
}

class Ticket
{
    ~Ticket()
    {
        Console.WriteLine("ファイナライザー");
    }
}
