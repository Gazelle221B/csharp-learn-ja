foreach (Season s in Enum.GetValues<Season>())
{
    Console.WriteLine($"{s}: {Describe(s)}");
}

// TODO: switch 式で、Spring => "花", Summer => "海", Autumn => "月", Winter => "雪" を返す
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
