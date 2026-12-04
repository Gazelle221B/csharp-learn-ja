int changingRoom = ReadSeconds();
int washingArea = ReadSeconds();

// TODO: FormatDuration を使い、脱衣所、洗い場、合計を順に表示する。

static string FormatDuration(int seconds)
{
    // TODO: 分と秒を求め、組み立てた文字列を返す。
    return "";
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
