foreach (var (x, y) in new[] { (1, 3), (1, 5), (4, 3), (7, 4) })
{
    int px = Math.Clamp(x, 2, 5), py = Math.Clamp(y, 2, 4);
    int dx = x - px, dy = y - py;
    Console.WriteLine($"({px}, {py}) {dx * dx + dy * dy <= 1}");
}
