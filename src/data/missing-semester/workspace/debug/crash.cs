// 点数の合計を出したい。でも、動かすと止まってしまいます。
int[] scores = { 70, 85, 90 };
Console.WriteLine(Sum(scores));

int Sum(int[] values)
{
    int total = 0;
    for (int i = 0; i <= values.Length; i++)
    {
        total += values[i];
    }
    return total;
}
