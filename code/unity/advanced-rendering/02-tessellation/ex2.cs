Vector3[] points =
{
    new Vector3(-1, 0.5f, 0), new Vector3(0, 0, 4), new Vector3(3, 0, 0),
    new Vector3(3, 0, 6)
};
Vector2[] uvs =
{
    new Vector2(0.1f, 0.3f), new Vector2(0, 0.8f), new Vector2(0.6f, 0),
    new Vector2(0.6f, 1)
};
Vector3 camera = new Vector3(1, 3, -4);

Patch a = new Patch(points[0..3], uvs[0..3], 1);
Patch b = new Patch([points[2], points[1], points[3]],
    [uvs[2], uvs[1], uvs[3]], 1);
ShowFactors("A", a);
ShowFactors("B", b);
ShowFactors("A を2倍", a with { Scale = 2 });

Console.WriteLine("[新しい点]");
ShowPoint(a, new Vector3(1, 0, 0));
ShowPoint(a, new Vector3(0, 1, 0));
ShowPoint(a, new Vector3(0.2f, 0.3f, 0.5f));
Console.WriteLine("[A を2倍 新しい点]");
ShowPoint(a with { Scale = 2 }, new Vector3(0.2f, 0.3f, 0.5f));

void ShowFactors(string title, Patch patch)
{
    Console.WriteLine($"[{title}]");
    float[] factors = patch.GetFactors(camera);
    for (int i = 0; i < 3; i++) Print($"辺{i} {factors[i]:F3}");
    Print($"内側 {factors[3]:F3}");
}

static void ShowPoint(Patch patch, Vector3 barys)
{
    Vector3 point = patch.GetPoint(barys);
    Vector2 uv = patch.GetUv(barys);
    Print($"位置 {point.X:F2},{point.Y:F2},{point.Z:F2}");
    Print($"  UV {uv.X:F2},{uv.Y:F2}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

record Patch(Vector3[] Points, Vector2[] Uvs, float Scale)
{
    const float ScreenHeight = 1080;
    const float PixelsPerEdge = 100; // 1 本を、この画素の数にしたい

    // 物体の中での位置を、世界の位置に直す
    Vector3 ToWorld(Vector3 point) => point * Scale;

    float GetEdgeFactor(Vector3 start, Vector3 end, Vector3 camera)
    {
        Vector3 a = ToWorld(start), b = ToWorld(end);
        float length = Vector3.Distance(a, b);
        float distance = Vector3.Distance((a + b) * 0.5f, camera);
        return length * ScreenHeight / (PixelsPerEdge * distance);
    }

    // 辺 0、辺 1、辺 2、内側の順
    public float[] GetFactors(Vector3 camera)
    {
        float e0 = GetEdgeFactor(Points[1], Points[2], camera);
        float e1 = GetEdgeFactor(Points[2], Points[0], camera);
        float e2 = GetEdgeFactor(Points[0], Points[1], camera);
        return [e0, e1, e2, (e0 + e1 + e2) / 3];
    }

    public Vector3 GetPoint(Vector3 barys)
    {
        return Points[0] * barys.X + Points[1] * barys.Y
            + Points[2] * barys.Z;
    }

    public Vector2 GetUv(Vector3 barys)
    {
        return Uvs[0] * barys.X + Uvs[1] * barys.Y + Uvs[2] * barys.Z;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector2(float X, float Y)
{
    public static Vector2 operator +(Vector2 a, Vector2 b) =>
        new Vector2(a.X + b.X, a.Y + b.Y);
    public static Vector2 operator *(Vector2 a, float scale) =>
        new Vector2(a.X * scale, a.Y * scale);
}

record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.X * scale, a.Y * scale, a.Z * scale);

    public static float Distance(Vector3 a, Vector3 b)
    {
        float x = a.X - b.X, y = a.Y - b.Y, z = a.Z - b.Z;
        return MathF.Sqrt(x * x + y * y + z * z);
    }
}
