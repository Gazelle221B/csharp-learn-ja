foreach (var (x, y) in new[] { (4, 2), (5, 2), (3, 4), (2, 1) })
{
    bool across = x <= 4 && x + 2 >= 1;
    bool up = y <= 3 && y + 2 >= 1;
    Console.WriteLine($"({x}, {y}) {across && up}");
}
