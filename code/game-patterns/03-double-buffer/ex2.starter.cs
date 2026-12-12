// 決まりを「両隣のうち、少なくとも一方が点いていたら点く」に変えます。
// 1 つ前の様子 current だけを読むように、TODO を埋めてください。
bool[] current = { false, false, false, false, true, false, false, false, false };
bool[] next = new bool[current.Length];

for (int step = 1; step <= 4; step++)
{
    for (int i = 0; i < current.Length; i++)
    {
        // TODO: 左隣と右隣を current から読み、どちらかが点いていたら next[i] を点ける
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
