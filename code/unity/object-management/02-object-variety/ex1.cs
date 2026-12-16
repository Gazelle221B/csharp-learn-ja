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
        int version = header < 0 ? -header : 0;
        int count = version == 0 ? header : next;
        result = $"{version} 版、{count} 個";
    }
    Console.WriteLine(FormattableString.Invariant(
        $"先頭 {header}、次 {next}: {result}"));
}
