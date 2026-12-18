// 確かめる側(書き換えない)。変換できない文字列が、間をあけて 2 つある
string[] texts = ["12", "abc", "7", "x1", "-3"];
foreach (string text in texts)
{
    await ShowAsync(text);
}
Console.WriteLine("最後まで進んだ");

async Task ShowAsync(string text)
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
