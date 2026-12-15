int sx = 1, sy = 2;
int ax = 5 - sx, ay = 4 - sy;
foreach (var (x, y) in new[] { (3, 4), (3, 3), (3, 2) })
{
    // TODO: 道の始点から見た二つの矢印を使う
    int z = 0;
    Console.WriteLine(z > 0 ? "左" : z < 0 ? "右" : "線上");
}
