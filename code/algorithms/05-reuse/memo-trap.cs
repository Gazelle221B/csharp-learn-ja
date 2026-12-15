// 記録のまだない印に 0 を使うと、答えが 0 のマスを何度も計算し直します。
// 入口のすぐ先が両方とも工事中なので、どの交差点までも 0 通りです。
string[] map =
{
    ".#......",
    "#.......",
    "........",
    "........",
    "........",
    "........",
    "........",
    "........",
};

Solve(0);
Solve(-1);

void Solve(long empty)
{
    long[,] memo = new long[8, 8];
    for (int r = 0; r < 8; r++)
    {
        for (int c = 0; c < 8; c++)
        {
            memo[r, c] = empty;
        }
    }
    int calls = 0;
    long total = Routes(7, 7);
    Console.WriteLine($"印が {empty}: {total} 通り、呼んだ {calls} 回");

    long Routes(int r, int c)
    {
        calls++;
        if (r < 0 || c < 0 || map[r][c] == '#')
        {
            return 0;
        }
        if (r == 0 && c == 0)
        {
            return 1;
        }
        if (memo[r, c] != empty)
        {
            return memo[r, c];
        }
        memo[r, c] = Routes(r - 1, c) + Routes(r, c - 1);
        return memo[r, c];
    }
}
