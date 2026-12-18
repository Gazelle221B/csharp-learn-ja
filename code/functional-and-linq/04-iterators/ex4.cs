int[] coins = [3, 4, 2, 5, 1];

// 確かめる側(書き換えない)。上限を変えて、どこで止まるかを確かめる
Show(10);
Show(9);
Show(7);
Show(2);
Show(100);

void Show(int limit)
{
    List<int> taken = [];
    foreach (int coin in TakeWhileFits(coins, limit))
    {
        taken.Add(coin);
    }
    string text = taken.Count == 0 ? "なし" : string.Join(" ", taken);
    Console.WriteLine($"上限 {limit}: {text}");
}

// 前から順に足していき、足すと合計が limit を超える値が来たら、そこで取り出しを終える
static IEnumerable<int> TakeWhileFits(int[] source, int limit)
{
    int total = 0;
    foreach (int value in source)
    {
        if (total + value > limit) yield break;
        total += value;
        yield return value;
    }
}
