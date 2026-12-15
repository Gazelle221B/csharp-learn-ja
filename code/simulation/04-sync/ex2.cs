int[] times = [0, 20, 40];
int[] angles = [0, 20, 60];
foreach (int t in new[] { 10, 20, 30 })
{
    for (int i = 1; i < times.Length; i++)
    {
        int left = times[i - 1], right = times[i];
        if (t < left || t > right) continue;
        double part = (double)(t - left) / (right - left);
        double angle = angles[i - 1] + (angles[i] - angles[i - 1]) * part;
        Console.WriteLine(FormattableString.Invariant($"{t} ms: {angle} 度"));
        break;
    }
}
