int[] rgb = [204, 51, 102];
foreach (int value in rgb)
{
    double input = value / 255.0;
    Console.WriteLine(FormattableString.Invariant($"{value} → {input}"));
}
