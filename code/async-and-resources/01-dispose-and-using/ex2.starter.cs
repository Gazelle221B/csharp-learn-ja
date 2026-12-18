// 確かめる側(書き換えない)。2 回呼ぶ。どちらも、メソッドを抜ける前に逆の順で解放する
Work("1 回目");
Console.WriteLine("次へ");
Work("2 回目");

static void Work(string label)
{
    // TODO: 下の 3 行を、using 宣言(using var)に書き換える
    var a = new Tray("A");
    var b = new Tray("B");
    var c = new Tray("C");
    Console.WriteLine($"{label}の処理");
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
