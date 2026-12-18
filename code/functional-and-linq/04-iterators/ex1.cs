// 確かめる側(書き換えない)。数え始めを変えて確かめる。0 からなら、1 つも返さない
Show(3);
Show(1);
Show(0);

// 3 まで聞いたら止める。止めたあとの 2 と 1 は、数えないはず
foreach (int n in Countdown(5))
{
    Console.WriteLine($"聞いた: {n}");
    if (n == 3) break;
}

void Show(int start)
{
    List<int> values = [];
    foreach (int n in Countdown(start))
    {
        values.Add(n);
    }
    string text = values.Count == 0 ? "なし" : string.Join(" ", values);
    Console.WriteLine($"{start} から: {text}");
}

// n から 1 まで数える。1 つ渡す直前に「数える: 5」の形で表示する
static IEnumerable<int> Countdown(int n)
{
    for (int i = n; i >= 1; i--)
    {
        Console.WriteLine($"数える: {i}");
        yield return i;
    }
}
