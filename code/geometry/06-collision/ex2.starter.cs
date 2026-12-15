foreach (var (x, y) in new[] { (1, 3), (1, 5), (4, 3), (7, 4) })
{
    // TODO: 箱の中か縁で、中心に最も近い点を求める
    int px = x, py = y;
    int dx = x - px, dy = y - py;
    Console.WriteLine($"({px}, {py}) {dx * dx + dy * dy <= 1}");
}
