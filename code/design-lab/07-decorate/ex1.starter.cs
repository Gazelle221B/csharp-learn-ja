var hill = AddBox("丘");
var river = AddBox("川");
Console.WriteLine(hill("3枚"));
Console.WriteLine(river("1枚"));

static Func<string, string> AddBox(string place)
{
    // TODO: 場所を覚え、印と本文を一緒に囲む関数を返す
    return s => s;
}
