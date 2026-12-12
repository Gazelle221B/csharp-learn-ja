// 電飾の列を 3 歩進めます。決まりは「両隣のうち、どちらか一方だけが点いていたら点く」。
bool[] current = { true, false, false, false, false, false, false };
bool[] next = new bool[current.Length];

for (int step = 1; step <= 3; step++)
{
    for (int i = 0; i < current.Length; i++)
    {
        bool left = i > 0 && current[i - 1];
        bool right = i < current.Length - 1 && current[i + 1];
        next[i] = left != right;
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
