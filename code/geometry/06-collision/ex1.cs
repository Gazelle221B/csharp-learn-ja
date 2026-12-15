int r = 2;
foreach (var (x, y, other) in new[] { (3, 4, 3), (3, 4, 2), (1, 1, 1) })
{
    int sum = r + other;
    bool hit = x * x + y * y <= sum * sum;
    Console.WriteLine(hit);
}
