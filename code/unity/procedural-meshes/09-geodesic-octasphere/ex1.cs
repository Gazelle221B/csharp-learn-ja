Console.WriteLine("[解像度 4 の列 1]");
ShowColumn(4, 1);
Console.WriteLine("[解像度 4 の列 3]");
ShowColumn(4, 3);
Console.WriteLine("[解像度 3 の列 3]");
ShowColumn(3, 3);

static void ShowColumn(int r, int u)
{
    for (int v = 1; v < r; v++)
        Console.WriteLine(FormattableString.Invariant(
            $"段 {v}: {GetFraction(r, u, v):F3}"));
}

// 右の辺から左の辺へ、どれだけ進むか
static float GetFraction(int r, int u, int v)
{
    float h = u + v;
    return v <= r - u ? v / h : (r - u) / (2f * r - h);
}
