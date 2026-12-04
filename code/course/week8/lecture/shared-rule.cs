Console.WriteLine($"0枚なら{BookmarkRule.CountBags(0)}袋");
Console.WriteLine($"6枚なら{BookmarkRule.CountBags(6)}袋");
Console.WriteLine($"7枚なら{BookmarkRule.CountBags(7)}袋");

static class BookmarkRule
{
    public static int CountBags(int sheets)
    {
        return (sheets + 5) / 6;
    }
}
