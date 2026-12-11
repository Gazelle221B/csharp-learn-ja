// average.cs に、途中の様子を出す行(★)を足したものです。
int[] scores = { 70, 85, 90, 65 };
int total = 0;
for (int i = 1; i < scores.Length; i++)
{
    total += scores[i];
    Console.Error.WriteLine($"i={i} scores[i]={scores[i]} total={total}"); // ★
}
Console.WriteLine($"平均: {total / scores.Length}");
