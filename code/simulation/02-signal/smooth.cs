int[] levels = [0, 0, 6, 6, 6, 0];
for (int i = 2; i < levels.Length; i++)
{
    double mean = (levels[i - 2] + levels[i - 1] + levels[i]) / 3.0;
    string lamp = mean >= 4 ? "点灯" : "消灯";
    Console.WriteLine(FormattableString.Invariant($"{i}: {mean} {lamp}"));
}
