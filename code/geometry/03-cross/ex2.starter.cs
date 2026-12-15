int ax = 1, ay = 0, az = 1;
foreach (var (bx, by, bz) in new[] { (0, 2, 0), (2, 0, 2), (0, -2, 0) })
{
    // TODO: A、B の順で3成分を求める
    int nx = 0, ny = 0, nz = 0;
    if (nx == 0 && ny == 0 && nz == 0)
        Console.WriteLine("面なし");
    else
        Console.WriteLine($"({nx}, {ny}, {nz})");
}
