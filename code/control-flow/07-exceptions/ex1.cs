string[] inputs = { "25", "abc", "7" };
int total = 0;

foreach (string text in inputs)
{
    try
    {
        total += int.Parse(text);
    }
    catch (FormatException)
    {
        Console.WriteLine($"{text} は無視しました");
    }
}

Console.WriteLine($"合計: {total}");
