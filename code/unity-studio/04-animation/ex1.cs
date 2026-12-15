var arrows = new List<Arrow>
{
    new("待機", ["歩く"], "移動"),
    new("待機", ["呼ぶ", "近い"], "手を振る"),
    new("手を振る", [], "待機"),
};

Console.WriteLine(Next("待機", ["呼ぶ"]));
Console.WriteLine(Next("待機", ["呼ぶ", "近い"]));
Console.WriteLine(Next("待機", ["呼ぶ", "近い", "歩く"]));
Console.WriteLine(Next("手を振る", []));
Console.WriteLine(Next("手を振る", ["歩く"]));

string Next(string now, string[] signs)
{
    foreach (Arrow arrow in arrows)
    {
        if (arrow.From != now) continue;
        if (arrow.Needs.All(signs.Contains)) return arrow.To;
    }
    return now;
}

record Arrow(string From, string[] Needs, string To);
