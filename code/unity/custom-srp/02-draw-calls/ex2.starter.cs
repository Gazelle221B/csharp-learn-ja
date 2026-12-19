Item ball = new Item("球", "白", "Unlit");
Item block = ball with { HasPropertyBlock = true };
Item instanced = block with { EnableInstancing = true };

Console.WriteLine("[SRP Batcher]");
ShowSetups("16色の材質", Repeat(16, i => ball with { Material = $"色{i}" }));
ShowSetups("形が交互", Repeat(6, i =>
    ball with { Mesh = i % 2 == 0 ? "球" : "箱" }));
ShowSetups("Clipが3番目", Repeat(4, i =>
    ball with { Variant = i == 2 ? "Unlit Clip" : "Unlit" }));
ShowSetups("物ごとの色", Repeat(16, i => block));
ShowSetups("物ごとの色が2番目", Repeat(4, i => i == 1 ? block : ball));
ShowSetups("なし", []);

Console.WriteLine("[インスタンシング]");
ShowDraws("16個", Repeat(16, i => instanced), true);
ShowDraws("パイプラインがオフ", Repeat(16, i => instanced), false);
ShowDraws("材質がオフ", Repeat(16, i => block), true);
ShowDraws("16色の材質", Repeat(16, i =>
    instanced with { Material = $"色{i}" }), true);
ShowDraws("球3個と箱2個", Repeat(5, i =>
    instanced with { Mesh = i < 3 ? "球" : "箱" }), true);
ShowDraws("形が交互", Repeat(6, i =>
    instanced with { Mesh = i % 2 == 0 ? "球" : "箱" }), true);
ShowDraws("なし", [], true);

Console.WriteLine("[一回の上限]");
Console.WriteLine($"同じ倍率 {DrawCounter.GetLimit(true)}個");
Console.WriteLine($"違う倍率 {DrawCounter.GetLimit(false)}個");
foreach (int count in new[] { 511, 512, 1023, 1024, 2046, 2047 })
{
    Item[] items = Repeat(count, i => instanced);
    int same = DrawCounter.CountDraws(items, true, true);
    int different = DrawCounter.CountDraws(items, true, false);
    Console.WriteLine($"{count}個 {same}回 {different}回");
}

static Item[] Repeat(int count, Func<int, Item> make) =>
    Enumerable.Range(0, count).Select(make).ToArray();

static void ShowSetups(string name, Item[] items)
{
    int draws = DrawCounter.CountDraws(items, false, true);
    Console.WriteLine(name);
    Console.WriteLine($" 指示{draws} 準備{DrawCounter.CountSetups(items)}");
}

static void ShowDraws(string name, Item[] items, bool pipelineInstancing)
{
    int draws = DrawCounter.CountDraws(items, pipelineInstancing, true);
    Console.WriteLine(name);
    Console.WriteLine($" 指示{draws} 全体{DrawCounter.CountAll(draws)}");
}

// Variant は、シェーダーと切り替えの指定の組み合わせ
record Item(string Mesh, string Material, string Variant,
    bool HasPropertyBlock = false, bool EnableInstancing = false);

static class DrawCounter
{
    // SRP Batcher が有効なときに、準備をやり直す回数
    public static int CountSetups(Item[] items)
    {
        // TODO: 前の物と準備を共用できないときだけ数える
        return items.Length;
    }

    // 一回の指示で渡せる個数
    public static int GetLimit(bool uniformScaling)
    {
        // TODO: 縦横が同じ倍率なら 1023、違えば 511 を返す
        return 1;
    }

    public static int CountDraws(Item[] items, bool pipelineInstancing,
        bool uniformScaling)
    {
        // TODO: 前の物と同じ指示に入れられないときだけ数える
        return items.Length;
    }

    public static int CountAll(int draws)
    {
        // TODO: 背景を消す 1 回と、画面へ出す 1 回を足す
        return draws;
    }
}
