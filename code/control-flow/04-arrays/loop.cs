int[] scores = { 80, 65, 92, 71 };

// for: 添字が必要なとき(何番目かを使う・書き換える)
for (int i = 0; i < scores.Length; i++)
{
    Console.WriteLine($"{i + 1} 人目: {scores[i]} 点");
}

// foreach: 全要素を順に読むだけなら、こちらが簡潔。
int sum = 0;
foreach (int s in scores)
{
    sum += s;
}
Console.WriteLine($"合計 {sum} 点、平均 {(double)sum / scores.Length} 点");

// 最大値を探す定番の形。
int max = scores[0];
foreach (int s in scores)
{
    if (s > max)
    {
        max = s;
    }
}
Console.WriteLine($"最高点: {max}");
