int[] wave = [3, -3, 1, -1, 0, 0];
int width = 4;
for (int start = 0; start + width <= wave.Length; start++)
{
    double sum = 0;
    for (int i = start; i < start + width; i++)
        sum += (double)wave[i] * wave[i];
    double power = sum / width;
    Console.WriteLine(FormattableString.Invariant($"開始 {start}: {power}"));
}
