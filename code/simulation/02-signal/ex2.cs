int[] levels = [4, 5, 4, 3, 4, 6, 5, 2];
bool on = false;
for (int i = 0; i < levels.Length; i++)
{
    bool before = on;
    if (levels[i] >= 5) on = true;
    if (levels[i] <= 3) on = false;
    if (before != on) Console.WriteLine($"切替 {i}");
}
