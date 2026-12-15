int x = 4, y = 2;
foreach (var (tx, ty) in new[] { (1, 6), (4, 2), (8, 2) })
{
    // TODO: 出発点から各目的地への差を求める
    int dx = 0, dy = 0;
    Console.WriteLine($"({dx}, {dy}) 距離 {Math.Sqrt(dx * dx + dy * dy)}");
}
