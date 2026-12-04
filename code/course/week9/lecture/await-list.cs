Console.WriteLine("一覧を読み込みます");
Kit[] kits = await ReadKitsAsync();
Console.WriteLine("読み込みが終わりました");

foreach (string name in kits.Where(kit => kit.Count > 0).Select(kit => kit.Name))
{
    Console.WriteLine(name);
}

static async Task<Kit[]> ReadKitsAsync()
{
    // 外部への通信に代えて、短い待ち時間で動きを試します。
    await Task.Delay(10);
    return new Kit[]
    {
        new Kit("紙芝居", 2),
        new Kit("輪投げ", 0),
        new Kit("折り紙セット", 3)
    };
}

record Kit(string Name, int Count);
