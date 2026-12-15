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
        // TODO: 今の状態から出て、Needs が全部そろう矢印なら To を返す
    }
    return now;
}

record Arrow(string From, string[] Needs, string To);
