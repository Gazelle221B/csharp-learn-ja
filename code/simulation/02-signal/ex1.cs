int[] wave = [1, -4, 2, -1, 3];
for (int start = 0; start + 3 <= wave.Length; start++)
{
    int peak = 0;
    for (int i = start; i < start + 3; i++)
        peak = Math.Max(peak, Math.Abs(wave[i]));
    Console.WriteLine($"開始 {start}: {peak}");
}
