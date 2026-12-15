int[] before = [30, 31, 46, 30, 45, 31, 30, 47];
Show("粒を半分", "同じ端末", before, [29, 30, 31, 30, 34, 30, 29, 30]);
Show("影を追加", "同じ端末", before, [36, 37, 48, 36, 47, 37, 36, 49]);
Show("粒を半分", "別の端末", before, [15, 16, 15, 16, 15, 16, 15, 16]);

void Show(string change, string device, int[] old, int[] now)
{
    string result;
    if (device != "同じ端末") result = "条件をそろえて測り直す";
    else if (Over(now) < Over(old)) result = "採用する";
    else result = "元に戻す";
    Console.WriteLine($"{change}({device}): {Over(old)} → {Over(now)} 回");
    Console.WriteLine($"  {result}");
}

int Over(int[] frames) => frames.Count(ms => ms > 33);
