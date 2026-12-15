int left = 20, right = 40;
int a = 20, b = 60;
foreach (int time in new[] { 20, 25, 30, 40, 45 })
{
    if (time < left || time > right)
    {
        Console.WriteLine($"{time} ms: 範囲外");
        continue;
    }
    double part = (double)(time - left) / (right - left);
    double angle = a + (b - a) * part;
    Console.WriteLine(FormattableString.Invariant($"{time} ms: {angle} 度"));
}
