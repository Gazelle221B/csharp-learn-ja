int[] coins = [3, 4, 2, 5, 1];

// 確かめる側(書き換えない)。上限を変えて、どこで止まるかを確かめる
Show(coins, 10);
Show(coins, 9);
Show(coins, 7);
Show(coins, 2);
Show(coins, 100);
// 0 円玉が入っていても、合計は増えないので、上限まで取り出し続ける
Show([3, 0, 4, 0, 1], 7);
// 足すと int に収まらない大きさになっても、上限を超えたと分かるか
Show([int.MaxValue, 1], int.MaxValue);

// 財布から 1 枚ずつ出す並びで、出すのと受け取るのが交互に進むかを確かめる
foreach (int coin in TakeWhileFits(Purse([3, 4, 2, 5, 1]), 7))
{
    Console.WriteLine($"受け取った: {coin}");
}

void Show(int[] source, int limit)
{
    List<int> taken = [];
    foreach (int coin in TakeWhileFits(source, limit))
    {
        taken.Add(coin);
    }
    string text = taken.Count == 0 ? "なし" : string.Join(" ", taken);
    Console.WriteLine($"上限 {limit}: {text}");
}

// 1 枚出すたびに「財布から: 3」の形で表示する並び
static IEnumerable<int> Purse(int[] coins)
{
    foreach (int coin in coins)
    {
        Console.WriteLine($"財布から: {coin}");
        yield return coin;
    }
}

// 前から順に足していき、足すと合計が limit を超える値が来たら、そこで取り出しを終える。
// 値はどれも 0 以上。合計は、int に収まらない大きさになっても数えられるように long にしてある
static IEnumerable<int> TakeWhileFits(IEnumerable<int> source, int limit)
{
    long total = 0;
    foreach (int value in source)
    {
        if (total + value > limit) yield break;
        total += value;
        yield return value;
    }
}
