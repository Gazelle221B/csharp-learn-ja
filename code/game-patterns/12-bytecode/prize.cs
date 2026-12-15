var total = new Add(new Name("コイン"), new Num(2));
var need = new Sub(new Num(12), total);

var a = new Dictionary<string, int> { ["コイン"] = 3 };
var b = new Dictionary<string, int> { ["コイン"] = 6 };
Console.WriteLine($"A あと{Eval(need, a)}枚");
Console.WriteLine($"B あと{Eval(need, b)}枚");

static int Eval(Expr e, Dictionary<string, int> env) => e switch
{
    Num n => n.Value,
    Name n => env[n.Key],
    Add sum => Eval(sum.Left, env) + Eval(sum.Right, env),
    Sub diff => Eval(diff.Left, env) - Eval(diff.Right, env),
    _ => throw new ArgumentException()
};

abstract record Expr;
record Num(int Value) : Expr;
record Name(string Key) : Expr;
record Add(Expr Left, Expr Right) : Expr;
record Sub(Expr Left, Expr Right) : Expr;
