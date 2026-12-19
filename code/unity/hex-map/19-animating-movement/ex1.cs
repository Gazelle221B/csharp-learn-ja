const float InnerDiameter = 17.320508f;
Vector3 start = new Vector3(0, 0, 0);
Vector3 right = new Vector3(InnerDiameter, 3, 0);
Vector3 back = new Vector3(InnerDiameter * 1.5f, 9, 15);
Vector3 left = new Vector3(InnerDiameter * 0.5f, 6, 15);

Show("上ってから下る", start, right, back, left);
Show("隣へ一歩", left, start);

static void Show(string name, params Vector3[] path)
{
    Console.WriteLine($"[{name}]");
    Traveler traveler = new Traveler(path);
    for (int segment = 0; segment < path.Length; segment++)
    {
        var (a, b, c) = traveler.GetTravelCurve(segment);
        Console.WriteLine($"区間{segment}");
        Print($"a {a}");
        Print($"b {b}");
        Print($"c {c}");
        foreach (float t in new[] { 0, 0.5f, 0.8f, 1 })
            Print($"{t:F1} {Bezier.GetPoint(a, b, c, t)}");
    }
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class Bezier
{
    // t が 0 なら a、1 なら c。途中では b のほうへ引かれる
    public static Vector3 GetPoint(Vector3 a, Vector3 b, Vector3 c, float t)
    {
        float r = 1 - t;
        return a * (r * r) + b * (2 * r * t) + c * (t * t);
    }
}

class Traveler
{
    readonly Vector3[] path;

    public Traveler(Vector3[] path) => this.path = path;

    // 一つのセルを通る曲線。区間の番号は、通るセルの番号と同じ
    public (Vector3 a, Vector3 b, Vector3 c) GetTravelCurve(int segment)
    {
        Vector3 b = path[segment], a = b, c = b;
        if (segment > 0) a = (path[segment - 1] + b) * 0.5f;
        if (segment < path.Length - 1) c = (b + path[segment + 1]) * 0.5f;
        return (a, b, c);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.X * scale, a.Y * scale, a.Z * scale);
    public override string ToString() =>
        FormattableString.Invariant($"{X:F4},{Y:F4},{Z:F4}");
}
