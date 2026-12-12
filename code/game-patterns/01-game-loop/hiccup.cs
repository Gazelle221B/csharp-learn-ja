// 途中の 1 周だけ、900 ミリ秒かかった場合です(重い読み込みなど)。
// 決まった刻みのループは、遅れた分をまとめて進めて取り戻します。
// ただし 1 周で進める回数に上限を付け、それを超えた遅れは捨てます。
int[] frames = { 100, 100, 900, 100, 100 };
const int Step = 100;
const int MaxUpdates = 5;
int lag = 0;
int position = 0;

for (int i = 0; i < frames.Length; i++)
{
    lag += frames[i];
    int updates = 0;
    while (lag >= Step && updates < MaxUpdates)
    {
        position++;
        updates++;
        lag -= Step;
    }
    Console.WriteLine($"{i + 1} 周目: {frames[i]} ミリ秒 → 進めた {updates} 回、位置 {position}");
    if (lag >= Step)
    {
        // 上限まで進めても残った遅れです。次の周に持ち越すと、次も上限まで進めることになります。
        Console.WriteLine($"  取り戻せない {lag} ミリ秒を捨てた");
        lag = 0;
    }
}
