int[] bgr = [102, 51, 204, 255, 0, 51];
double[] input = new double[bgr.Length];
for (int p = 0; p < bgr.Length / 3; p++)
{
    // TODO: 画素の順を保ち、色を並べ替えて 0〜1 に直す。
}
foreach (double value in input)
    Console.WriteLine(FormattableString.Invariant($"{value}"));
