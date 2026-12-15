int?[] light = [2, 0, null, 8, 2];
int sum = 0;
int count = 0;
foreach (int? sample in light)
{
    if (sample is int value)
    {
        sum += value;
        count++;
    }
}
if (count == 0)
    Console.WriteLine("記録なし");
else
    Console.WriteLine(FormattableString.Invariant($"平均 {(double)sum / count}"));
