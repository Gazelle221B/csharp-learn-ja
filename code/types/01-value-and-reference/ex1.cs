var a = new Score { Value = 10 };
var b = a;
b.Value = 50;

Console.WriteLine($"a={a.Value}, b={b.Value}");

struct Score
{
    public int Value;
}
