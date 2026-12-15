int cameraZ = 3;
var lamps = new[] { ("A", 4, 2, 7), ("B", 3, 1, 5),
                    ("C", 6, 1, 6), ("D", 2, 1, 3) };
int best = int.MaxValue;
string result = "なし";
foreach (var (id, wx, wy, wz) in lamps)
{
    int x = wx - 2, y = wy - 1, z = wz - cameraZ;
    if (z < 1 || z > 8) continue;
    double u = 160 + 120.0 * x / z;
    double v = 90 - 120.0 * y / z;
    if (u >= 0 && u < 320 && v >= 0 && v < 180 && z < best)
    {
        best = z;
        result = $"{id} ({u}, {v})";
    }
}
Console.WriteLine(result);
