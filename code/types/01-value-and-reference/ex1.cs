foreach (int start in new[] { 10, 70 })
{
    var a = new Score { Value = start };
    Score b = a;
    b.Value += 40;
    Console.WriteLine($"struct: a={a.Value}, b={b.Value}");
    a.Value = 20;
    Console.WriteLine($"struct: a={a.Value}, b={b.Value}");

    var c = new Board { Value = start };
    Board d = c;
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
