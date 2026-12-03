string[] texts = ["12", "abc", "7"];

foreach (string text in texts)
{
    try
    {
        int value = await DoubleAsync(text);
        Console.WriteLine($"{text} -> {value}");
    }
    catch (FormatException)
    {
        Console.WriteLine($"変換できません: {text}");
    }
}

async Task<int> DoubleAsync(string text)
{
    await Task.Delay(10);
    return int.Parse(text) * 2;
}
