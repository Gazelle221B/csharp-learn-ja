int cameraZ = 3;
var lamps = new[] { ("A", 4, 2, 7), ("B", 3, 1, 5),
                    ("C", 6, 1, 6), ("D", 2, 1, 3) };
int best = int.MaxValue;
string result = "なし";
foreach (var (id, wx, wy, wz) in lamps)
{
    // TODO: カメラ基準に直し、奥行きを調べてから投影する
    int z = wz;
    double u = 0, v = 0;
    // TODO: 画面内で、今までより手前の点だけを残す
    if (z < best)
    {
        best = z;
        result = $"{id} ({u}, {v})";
    }
}
Console.WriteLine(result);
