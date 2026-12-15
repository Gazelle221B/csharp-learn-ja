int x = 2, y = 1;
int sx = 2 * x, sy = 2 * y;
int rx = -sy, ry = sx;
Console.WriteLine($"拡大 ({sx}, {sy})");
Console.WriteLine($"回転 ({rx}, {ry})");
Console.WriteLine($"全体 ({5 + rx}, {1 + ry})");
