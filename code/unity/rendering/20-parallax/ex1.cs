Surface wall = new Surface(new Vector3(1, 0, 0), new Vector3(0, 1, 0),
    new Vector3(0, 0, -1));
Surface floor = new Surface(new Vector3(1, 0, 0), new Vector3(0, 0, 1),
    new Vector3(0, 1, 0));
Surface side = new Surface(new Vector3(0, 0, 1), new Vector3(0, 1, 0),
    new Vector3(1, 0, 0));
Vector3 right = new Vector3(3, 1.5f, -3), left = new Vector3(-3, 1.5f, -3);
Vector3 shallow = new Vector3(-4, 0.8f, -0.2f);

foreach (bool limited in new[] { false, true })
{
    Console.WriteLine(limited ? "[Limited]" : "[Offset]");
    Show("高さ1.0", wall.GetOffset(right, 1, limited));
    Show("高さ0.5", wall.GetOffset(right, 0.5f, limited));
    Show("高さ0.2", wall.GetOffset(right, 0.2f, limited));
    Show("左から", wall.GetOffset(left, 1, limited));
    Show("床", floor.GetOffset(new Vector3(1, 2, -2), 1, limited));
    Show("横の面", side.GetOffset(right, 1, limited));
    Show("浅い角度", wall.GetOffset(shallow, 1, limited));
}

Console.WriteLine("[Bias 0]");
Show("高さ1.0", (wall with { Bias = 0 }).GetOffset(right, 1, false));

Console.WriteLine("[細部]");
Vector2 offset = wall.GetOffset(right, 1, false);
Vector2 main = new Vector2(2, 4), detail = new Vector2(6, 2);
Show("高さ1.0", Surface.GetDetailOffset(offset, main, detail));

static void Show(string name, Vector2 offset)
{
    Console.WriteLine(name);
    Console.WriteLine($"  {offset}");
}

// 面に沿った二つの向きと、面の外を向く法線。どれも長さ 1 で、互いに直角
record Surface(Vector3 Tangent, Vector3 Binormal, Vector3 Normal)
{
    public float Strength { get; init; } = 0.1f;
    public float Bias { get; init; } = 0.42f;

    Vector3 ToTangent(Vector3 toCamera)
    {
        return new Vector3(Vector3.Dot(toCamera, Tangent),
            Vector3.Dot(toCamera, Binormal), Vector3.Dot(toCamera, Normal));
    }

    public Vector2 GetOffset(Vector3 toCamera, float height, bool limited)
    {
        Vector3 view = ToTangent(toCamera).Normalized();
        float divisor = limited ? 1 : view.Z + Bias;
        float scale = (height - 0.5f) * Strength / divisor;
        return new Vector2(view.X * scale, view.Y * scale);
    }

    // 元の画像のずれを、細部の画像のタイリングに直す
    public static Vector2 GetDetailOffset(Vector2 offset, Vector2 main,
        Vector2 detail)
    {
        return new Vector2(offset.X * detail.X / main.X,
            offset.Y * detail.Y / main.Y);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector2(float X, float Y)
{
    // 0 を足して、負の 0 を 0 にそろえる
    public override string ToString() =>
        FormattableString.Invariant($"{X + 0:F4},{Y + 0:F4}");
}

record struct Vector3(float X, float Y, float Z)
{
    public static float Dot(Vector3 a, Vector3 b) =>
        a.X * b.X + a.Y * b.Y + a.Z * b.Z;

    public Vector3 Normalized()
    {
        float length = MathF.Sqrt(Dot(this, this));
        return new Vector3(X / length, Y / length, Z / length);
    }
}
