int sx = 1, sy = 2;
int ax = 5 - sx, ay = 4 - sy;
foreach (var (x, y) in new[] { (3, 4), (3, 3), (3, 2) })
{
    int z = ax * (y - sy) - ay * (x - sx);
    Console.WriteLine(z > 0 ? "左" : z < 0 ? "右" : "線上");
}
