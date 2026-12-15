int[] bgr = [102, 51, 204, 255, 0, 51];
double[] input = new double[bgr.Length];
for (int p = 0; p < bgr.Length / 3; p++)
{
    for (int c = 0; c < 3; c++)
        input[p * 3 + c] = bgr[p * 3 + (2 - c)] / 255.0;
}
foreach (double value in input)
    Console.WriteLine(FormattableString.Invariant($"{value}"));
