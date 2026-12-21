// 確かめる側(書き換えない)
using (var a = new Drawer("A", 7))
{
    Console.WriteLine("A を使う");
}

var b = new Drawer("B", 8);
Console.WriteLine("B を使う");
b.Dispose();
b.Dispose();

var c = new Drawer("C", 9);
Console.WriteLine("C を忘れる");
c.RunLikeFinalizer();
// ファイナライザーの道でも、2 回目は何もしない
c.RunLikeFinalizer();

// 基底クラス(書き換えない)
class Shelf : IDisposable
{
    bool _disposed;

    public void Dispose()
    {
        Dispose(true);
        GC.SuppressFinalize(this);
    }

    ~Shelf() => Dispose(false);

    // GC がファイナライザーを呼んだときと同じ道を、確かめる側が通すための入口
    public void RunLikeFinalizer()
    {
        Dispose(false);
        GC.SuppressFinalize(this);
    }

    protected virtual void Dispose(bool disposing)
    {
        if (_disposed) return;
        // 受け取った disposing の値も表示して、どちらの道で来たかを見せる
        Console.WriteLine($"  棚の札: {disposing}");
        _disposed = true;
    }
}

// メモ帳(書き換えない)。Drawer が持つ、.NET の中の片付けが要る物
class Note(string name) : IDisposable
{
    public void Dispose() => Console.WriteLine($"  メモ {name} を閉じる");
}

class Drawer(string name, int key) : Shelf
{
    readonly Note _note = new(name);
    bool _disposed;

    protected override void Dispose(bool disposing)
    {
        if (_disposed) return;
        if (disposing)
        {
            // ファイナライザーから来たときは、ほかのオブジェクトに触らない
            _note.Dispose();
        }
        Console.WriteLine($"  鍵 {key} を返す");
        _disposed = true;
        base.Dispose(disposing);
    }
}
