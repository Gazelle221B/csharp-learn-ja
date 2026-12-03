// 1, 2, 4, 8, ... と倍々になる無限シーケンスから、100 未満の値だけを表示する
foreach (var n in Powers())
{
    if (n >= 100) break;
    Console.WriteLine(n);
}

// TODO: 1 から始めて、2 倍ずつ増える値を無限に yield return する
static IEnumerable<int> Powers()
{
    yield break;
}
