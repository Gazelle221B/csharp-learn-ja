int changingRoom = ReadSeconds();
int washingArea = ReadSeconds();

Console.WriteLine($"脱衣所: {FormatDuration(changingRoom)}");
Console.WriteLine($"洗い場: {FormatDuration(washingArea)}");
Console.WriteLine($"合計: {FormatDuration(changingRoom + washingArea)}");

static string FormatDuration(int seconds)
{
    int minutes = seconds / 60;
    int remainingSeconds = seconds % 60;
    return $"{minutes}分{remainingSeconds}秒";
}

static int ReadSeconds()
{
    // 入力が足りないときも、残りの表示を確かめられるようにする。
    string? line = Console.ReadLine();
    if (int.TryParse(line, out int seconds) && seconds >= 0 && seconds <= 3600)
    {
        return seconds;
    }

    return 0;
}
