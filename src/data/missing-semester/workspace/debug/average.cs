// 4 人の点数の平均を出したい。でも、答えが小さすぎます。
int[] scores = { 70, 85, 90, 65 };
int total = 0;
for (int i = 1; i < scores.Length; i++)
{
    total += scores[i];
}
Console.WriteLine($"平均: {total / scores.Length}");
