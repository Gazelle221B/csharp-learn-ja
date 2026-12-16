// 点を 4 個に減らしたグラフです。X は、左から順に入れてあります。
// Z は 0 以外にして、変わらないことを最後に確かめます。
Transform[] points =
{
    new Transform { localPosition = new Vector3(-0.75f, 0f, 0.5f) },
    new Transform { localPosition = new Vector3(-0.25f, 0f, 0.25f) },
    new Transform { localPosition = new Vector3(0.25f, 0f, -0.25f) },
    new Transform { localPosition = new Vector3(0.75f, 0f, -0.5f) },
};

UpdatePoints(points, 0f);
ShowHeights(points, 0f);
UpdatePoints(points, 0.125f);
ShowHeights(points, 0.125f);
UpdatePoints(points, 0.5f);
ShowHeights(points, 0.5f);
ShowXAndZ(points);

static void UpdatePoints(Transform[] points, float time)
{
    for (int i = 0; i < points.Length; i++)
    {
        Vector3 position = points[i].localPosition;
        position.y = MathF.Sin(MathF.PI * (position.x + time));
        // position はコピーなので、書き戻して初めて点が動く
        points[i].localPosition = position;
    }
}

static void ShowHeights(Transform[] points, float time)
{
    Console.WriteLine(FormattableString.Invariant($"{time:F3} 秒の高さ"));
    string line = "Y";
    foreach (Transform point in points)
    {
        float y = point.localPosition.y;
        line += FormattableString.Invariant($" {y:F2}");
    }
    Console.WriteLine(line);
}

static void ShowXAndZ(Transform[] points)
{
    Console.WriteLine("動かした後の X と Z");
    string xLine = "X";
    string zLine = "Z";
    foreach (Transform point in points)
    {
        Vector3 position = point.localPosition;
        xLine += FormattableString.Invariant($" {position.x:F2}");
        zLine += FormattableString.Invariant($" {position.z:F2}");
    }
    Console.WriteLine(xLine);
    Console.WriteLine(zLine);
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct Vector3
{
    public float x, y, z;

    public Vector3(float x, float y, float z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }
}

class Transform
{
    public Vector3 localPosition { get; set; }
}
