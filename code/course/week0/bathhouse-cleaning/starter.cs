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
    return int.Parse(Console.ReadLine() ?? "0");
}
