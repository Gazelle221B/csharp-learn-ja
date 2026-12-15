// 同じチャイムの波。高さが 100 を越えた分は欠ける
int[] wave = [0, 40, 0, -40];

foreach (int count in new[] { 1, 2, 3 })
    Console.WriteLine($"{count} 個同時: 最大 {Peak(count, 0)}");
Console.WriteLine($"3 個を 1 目盛りずつずらす: 最大 {Peak(3, 1)}");

int Peak(int count, int delay)
{
    int peak = 0;
    for (int time = 0; time < wave.Length; time++)
    {
        int sum = 0;
        for (int i = 0; i < count; i++)
            sum += wave[(time + i * delay) % wave.Length];
        peak = Math.Max(peak, Math.Abs(sum));
    }
    return peak;
}
