int fx = 2, fy = 1;
foreach (var (x, y) in new[] { (4, 1), (1, 4), (1, 1) })
{
    int dx = x - 2, dy = y - 2;
    // TODO: 前向きと相手までの差から内積を求める
    int dot = 0;
    Console.WriteLine($"{dot} {dot > 0}");
}
