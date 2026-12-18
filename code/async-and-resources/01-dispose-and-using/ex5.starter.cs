// 確かめる側(書き換えない)
Cook();
Console.WriteLine("片付け終わり");

static void Cook()
{
    using var pot = new Burner("鍋");
    // TODO: フライパンは、炒め終えたらすぐ火を止める。
    //       { } で囲んで、using 宣言が効く範囲を短くする
    using var pan = new Burner("フライパン");
    Console.WriteLine("野菜を炒める");
    Console.WriteLine("スープを煮込む");
}

class Burner : IDisposable
{
    private readonly string _name;

    public Burner(string name)
    {
        _name = name;
        Console.WriteLine($"{_name}: 火をつけた");
    }

    public void Dispose() => Console.WriteLine($"{_name}: 火を止めた");
}
