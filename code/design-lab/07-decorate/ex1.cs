var hill = AddBox("丘");
var river = AddBox("川");
Console.WriteLine(hill("3枚"));
Console.WriteLine(river("1枚"));

static Func<string, string> AddBox(string place)
{
    return s => $"【{place} {s}】";
}
