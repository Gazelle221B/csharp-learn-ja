foreach (int start in new[] { 10, 70 })
{
    var a = new Score { Value = start };
    // TODO 1: new Score() をやめて、b に a を代入する
    Score b = new Score();
    b.Value += 40;
    Console.WriteLine($"struct: a={a.Value}, b={b.Value}");
    a.Value = 20;
    Console.WriteLine($"struct: a={a.Value}, b={b.Value}");

    var c = new Board { Value = start };
    // TODO 2: new Board() をやめて、d に c を代入する
    Board d = new Board();
    d.Value += 40;
    Console.WriteLine($"class : c={c.Value}, d={d.Value}");
    c.Value = 20;
    Console.WriteLine($"class : c={c.Value}, d={d.Value}");
}

struct Score
{
    public int Value;
}

class Board
{
    public int Value;
}
