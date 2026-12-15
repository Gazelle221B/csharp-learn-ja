var settings = new Dictionary<string, int> { ["練習"] = 2, ["公開"] = 3 };
foreach (string name in new[] { "練習", "公開", "未指定" })
{
    if (!settings.TryGetValue(name, out int limit))
    {
        Console.WriteLine($"{name} 起動を保留");
        continue;
    }
    Console.WriteLine($"{name} 上限{limit}個");
}
