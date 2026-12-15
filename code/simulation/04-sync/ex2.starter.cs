int[] times = [0, 20, 40];
int[] angles = [0, 20, 60];
foreach (int t in new[] { 10, 20, 30 })
{
    for (int i = 1; i < times.Length; i++)
    {
        int left = times[i - 1], right = times[i];
        // TODO: t を挟む区間で角度を求め、1 回表示して内側を抜ける。
    }
}
