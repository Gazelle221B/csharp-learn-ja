Settings[] all =
{
    new Settings("なし", false, false, false),
    new Settings("S", true, false, false),
    new Settings("I", false, true, false),
    new Settings("S+I", true, true, false),
    new Settings("S+色", true, false, true),
    new Settings("S+I+色", true, true, true),
    new Settings("I+色", false, true, true)
};

Console.WriteLine("[設定]");
foreach (Settings settings in all)
{
    Console.WriteLine($"{settings.Name} {settings.ChoosePath()}");
    Show("  ", settings, 1000);
}

Console.WriteLine("[数を変える]");
foreach (int count in new[] { 1, 249, 250, 251, 700 })
    Show($"{count}個 ", all[2], count);

Console.WriteLine("[混ざった場面]");
Show("色なし300個 ", all[3], 300);
Show("色あり400個 ", all[5], 400);

static void Show(string title, Settings settings, int count)
{
    int draws = settings.CountDraws(count);
    int setups = settings.CountSetups(count);
    Console.WriteLine($"{title}命令{draws} 準備{setups}");
}

enum Path { SrpBatcher, Instancing, Single }

record Settings(string Name, bool SrpBatcher, bool Instancing,
    bool PerObjectColor)
{
    const int PerTable = 250; // 1 回のインスタンシングで描ける数

    public Path ChoosePath()
    {
        // TODO: 使える描き方を、優先する順に調べる
        return Path.Single;
    }

    // 描く命令の数
    public int CountDraws(int count)
    {
        // TODO: インスタンシングなら、まとめて描く
        return count;
    }

    // 描く前の準備の数
    public int CountSetups(int count)
    {
        // TODO: 準備をやり直す回数を数える
        return 1;
    }
}
