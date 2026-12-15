int ax = 1, ay = 0, az = 1;
foreach (var (bx, by, bz) in new[] { (0, 2, 0), (2, 0, 2), (0, -2, 0) })
{
    int nx = ay * bz - az * by;
    int ny = az * bx - ax * bz;
    int nz = ax * by - ay * bx;
    if (nx == 0 && ny == 0 && nz == 0)
        Console.WriteLine("面なし");
    else
        Console.WriteLine($"({nx}, {ny}, {nz})");
}
