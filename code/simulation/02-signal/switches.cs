int[] levels = [3, 5, 4, 5, 6, 4, 3];
bool on = false;
foreach (int level in levels)
{
    if (level >= 5) on = true;
    if (level <= 3) on = false;
    string lamp = on ? "点灯" : "消灯";
    Console.WriteLine($"{level}: {lamp}");
}
