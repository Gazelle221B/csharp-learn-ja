// 先頭の整数、その次の整数、ゲームが読める一番新しい版の順です。
Console.WriteLine("1 版まで読めるゲーム");
Open(3, 9, 1);
Open(0, 9, 1);
Open(-1, 5, 1);
Open(-1, 0, 1);
Open(-2, 4, 1);
Console.WriteLine("2 版まで読めるゲーム");
Open(-2, 4, 2);
Open(-1, 4, 2);
Open(6, 9, 2);

static void Open(int header, int next, int latestVersion)
{
    string result;
    if (header < -latestVersion)
    {
        result = "断る";
    }
    else
    {
        // TODO: 先頭の整数から版を決め、版に合わせて個数を選ぶ
        int version = 0;
        int count = 0;
        result = $"{version} 版、{count} 個";
    }
    Console.WriteLine(FormattableString.Invariant(
        $"先頭 {header}、次 {next}: {result}"));
}
