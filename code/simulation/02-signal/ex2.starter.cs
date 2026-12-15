int[] levels = [4, 5, 4, 3, 4, 6, 5, 2];
bool on = false;
for (int i = 0; i < levels.Length; i++)
{
    bool before = on;
    // TODO: 二つの境目を使って on を更新する。
    if (before != on) Console.WriteLine($"切替 {i}");
}
