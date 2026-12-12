// 1 つ前の様子(current)だけを読み、次の様子(next)にだけ書きます。
// 全員分を書き終えたら、2 つの配列を入れ替えます。
bool[] current = { false, false, false, false, true, false, false, false, false };
bool[] next = new bool[current.Length];
Console.WriteLine("はじめ " + Draw(current));

for (int step = 1; step <= 4; step++)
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
