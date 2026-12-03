foreach (Season s in Enum.GetValues<Season>())
{
    Console.WriteLine($"{s}: {Describe(s)}");
}

string Describe(Season s) => s switch
{
    Season.Spring => "花",
    Season.Summer => "海",
    Season.Autumn => "月",
    Season.Winter => "雪",
    _ => "",
};

enum Season
{
    Spring,
    Summer,
    Autumn,
    Winter,
}
