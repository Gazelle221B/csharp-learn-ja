// 1 円・4 円・6 円の硬貨だけがある国で、ちょうど払う最少の枚数を表で求めます。
int[] coins = { 1, 4, 6 };
const int Max = 12;
int[] best = new int[Max + 1]; // best[x] は x 円を払う最少の枚数

for (int x = 1; x <= Max; x++)
{
    best[x] = x; // 1 円だけで払えば x 枚。これより多くなることはない
    foreach (int coin in coins)
    {
        // best[x - coin] は x より小さい金額なので、もう埋まっている
        if (coin <= x && best[x - coin] + 1 < best[x])
        {
            best[x] = best[x - coin] + 1;
        }
    }
}

Console.Write("金額");
for (int x = 0; x <= Max; x++) Console.Write($"{x,3}");
Console.WriteLine();
Console.Write("枚数");
foreach (int count in best) Console.Write($"{count,3}");
Console.WriteLine();
Console.WriteLine($"8 円: 表 {best[8]} 枚、大きい硬貨から {LargestFirst(8)} 枚");

// 比べるための別のやり方: 使える一番大きい硬貨から順に使う
int LargestFirst(int amount)
{
    int count = 0;
    for (int i = coins.Length - 1; i >= 0; i--)
    {
        count += amount / coins[i];
        amount %= coins[i];
    }
    return count;
}
