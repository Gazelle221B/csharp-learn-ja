Lend();

// 勧める使い方ではありません。ファイナライザーが動く様子を見るためだけに、
// GC を動かして、ファイナライザーが終わるまで待ちます。
GC.Collect();
GC.WaitForPendingFinalizers();
Console.WriteLine("最後の行");

static void Lend()
{
    _ = new Ticket();
}

class Ticket
{
    ~Ticket()
    {
        Console.WriteLine("ファイナライザー");
    }
}
