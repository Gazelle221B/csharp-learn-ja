// 横 3、縦 2 の迷路です。通路の印は、北 1・東 2・南 4・西 8 です。
// 先に書いた行が、下の行 0 です。
int sizeX = 3;
int sizeY = 2;
int[] cells =
{
    2, 11, 8,
    2, 12, 0,
};
float[] current = { 0.5f, 0.25f, 1f, 0.75f, 0f, 0.8f };
float[] next = new float[current.Length];
int player = 2;

for (int step = 1; step <= 2; step++)
{
    Disperse(current, next);
    // 書き終えた配列を、次の更新では読む側に回す
    (current, next) = (next, current);
    Show($"{step} 回目", current);
    current[player] = 1f;
}

void Disperse(float[] old, float[] next)
{
    for (int i = 0; i < old.Length; i++)
    {
        float sum = 0f;
        int count = 0;
        for (int d = 0; d < 4; d++)
        {
            // 印のない方向は壁なので、匂いは通らない
            if ((cells[i] & (1 << d)) == 0) continue;
            sum += old[Neighbor(i, d)];
            count++;
        }
        next[i] = (old[i] + (sum - old[i] * count) * 0.2f) * 0.5f;
    }
}

// 方向は北 0・東 1・南 2・西 3。盤面の外なら -1 を返す
int Neighbor(int index, int direction)
{
    int x = index % sizeX;
    int y = index / sizeX;
    if (direction == 0) y++;
    else if (direction == 1) x++;
    else if (direction == 2) y--;
    else x--;
    bool inside = x >= 0 && x < sizeX && y >= 0 && y < sizeY;
    return inside ? y * sizeX + x : -1;
}

void Show(string title, float[] scent)
{
    Console.WriteLine(title);
    for (int y = sizeY - 1; y >= 0; y--)
    {
        string line = "";
        for (int x = 0; x < sizeX; x++)
            line += FormattableString.Invariant($"{scent[y * sizeX + x]:F4} ");
        Console.WriteLine(line.TrimEnd());
    }
}
