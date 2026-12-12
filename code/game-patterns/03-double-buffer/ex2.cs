// 決まりを「両隣のうち、少なくとも一方が点いていたら点く」に変えます。
bool[] current = { false, false, false, false, true, false, false, false, false };
bool[] next = new bool[current.Length];

for (int step = 1; step <= 4; step++)
{
    for (int i = 0; i < current.Length; i++)
    {
        bool left = i > 0 && current[i - 1];
        bool right = i < current.Length - 1 && current[i + 1];
        next[i] = left || right;
    }
    (current, next) = (next, current);
    Console.WriteLine($"{step} 歩目 " + Draw(current));
}

static string Draw(bool[] lamps)
{
    string line = "";
    foreach (bool on in lamps) line += on ? "*" : ".";
    return line;
}
