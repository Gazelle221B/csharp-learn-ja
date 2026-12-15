int ax = 3, ay = 1;
foreach (var (bx, by) in new[] { (2, 3), (3, 1), (4, 0) })
{
    int z = ax * by - ay * bx;
    string side = z > 0 ? "左" : z < 0 ? "右" : "線上";
    Console.WriteLine($"{z} {side}");
}
