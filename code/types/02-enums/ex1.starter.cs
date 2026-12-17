foreach (Season s in Enum.GetValues<Season>())
{
    Console.WriteLine($"{s}: {Describe(s)}");
}
Console.WriteLine($"4: {Describe((Season)4)}");
Console.WriteLine($"-1: {Describe((Season)(-1))}");

// TODO: switch 式で、Spring は "花"、Summer は "海"、Autumn は "月"、
//       Winter は "雪"、どれでもなければ "不明" を返す
string Describe(Season s)
{
    return "";
}

enum Season
{
    Spring,
    Summer,
    Autumn,
    Winter,
}
