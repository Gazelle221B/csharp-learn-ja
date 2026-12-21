using (var drawer = new Drawer())
{
    Console.WriteLine("引き出しを使う");
}
Console.WriteLine("using の後");

class Shelf : IDisposable
{
    bool _disposed;

    // using を抜けるときや、自分で呼んだときの入口
    public void Dispose()
    {
        Dispose(true);
        // 片付けは済んだので、ファイナライザーを呼ばなくてよいと GC に伝える
        GC.SuppressFinalize(this);
    }

    // Dispose を呼び忘れたときに、GC が呼ぶかもしれない入口
    ~Shelf() => Dispose(false);

    protected virtual void Dispose(bool disposing)
    {
        if (_disposed) return;
        Console.WriteLine($"  棚 disposing={disposing}");
        _disposed = true;
    }
}

class Drawer : Shelf
{
    bool _disposed;

    // 自分の分を片付けてから、基底クラスに続きを頼む
    protected override void Dispose(bool disposing)
    {
        if (_disposed) return;
        Console.WriteLine($"  引き出し disposing={disposing}");
        _disposed = true;
        base.Dispose(disposing);
    }
}
