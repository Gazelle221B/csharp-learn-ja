// n を 2 倍ずつにして、手数が何倍になるかを並べます。
// 割り算の結果は 10 倍した整数で求め、小数の書式に頼らずに表示します。
int previousLinear = 0;
int previousPairs = 0;
int previousRounds = 0;
for (int n = 10; n <= 160; n *= 2)
{
    int linear = CountLinear(n);
    int pairs = CountPairs(n);
    int rounds = CountRounds(n);
    Console.WriteLine($"n = {n}: 比例 {linear}、二重 {pairs}、対数 {rounds}");
    if (previousPairs > 0)
    {
        Console.WriteLine(
            $"  前の n と比べて 比例 {Times(linear, previousLinear)} 倍、" +
            $"二重 {Times(pairs, previousPairs)} 倍、" +
            $"対数 +{rounds - previousRounds}");
    }
    previousLinear = linear;
    previousPairs = pairs;
    previousRounds = rounds;
}

int CountLinear(int n)
{
    int count = 0;
    for (int i = 0; i < n; i++)
    {
        count++;
    }
    return count;
}

int CountPairs(int n)
{
    int count = 0;
    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < i; j++)
        {
            count++;
        }
    }
    return count;
}

int CountRounds(int n)
{
    int rounds = 0;
    while (n > 1)
    {
        n = (n + 1) / 2;
        rounds++;
    }
    return rounds;
}

// 小数第 1 位までを切り捨てで表す(4.22 倍なら "4.2")
string Times(int now, int before)
{
    int tenths = now * 10 / before;
    return $"{tenths / 10}.{tenths % 10}";
}
