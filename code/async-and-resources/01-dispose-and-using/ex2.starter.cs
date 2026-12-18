// 確かめる側(書き換えない)。2 回呼ぶ。2 回目は、処理の途中で例外が起きる。
// どちらも、メソッドを抜ける前に逆の順で解放する
Work("1 回目", () => { });
Console.WriteLine("次へ");
try
{
    Work("2 回目", () => { throw new InvalidOperationException("トレーを落とした"); });
}
catch (InvalidOperationException e)
{
    Console.WriteLine(e.Message);
}

// step は、処理の続き。失敗すると例外を投げる
static void Work(string label, Action step)
{
    // TODO: 下の 3 行を、using 宣言(using var)に書き換える
    var a = new Tray("A");
    var b = new Tray("B");
    var c = new Tray("C");
    Console.WriteLine($"{label}の処理");
    step();
}

class Tray : IDisposable
{
    private readonly string _name;

    public Tray(string name)
    {
        _name = name;
        Console.WriteLine($"{_name} 取得");
    }

    public void Dispose() => Console.WriteLine($"{_name} 解放");
}
