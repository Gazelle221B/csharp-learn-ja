foreach (Season s in Enum.GetValues<Season>())
{
    Console.WriteLine($"{s}: {Describe(s)}");
}
Console.WriteLine($"4: {Describe((Season)4)}");
Console.WriteLine($"-1: {Describe((Season)(-1))}");

string Describe(Season s) => s switch
{
    Season.Spring => "花",
    Season.Summer => "海",
    Season.Autumn => "月",
    Season.Winter => "雪",
    _ => "不明",
};

enum Season
{
    Spring,
    Summer,
    Autumn,
    Winter,
}
