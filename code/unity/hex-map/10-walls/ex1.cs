Show("同じ高さ", new Vector3(6f, 0f, 1f), new Vector3(10f, 0f, 4f));
Show("向こうが高い", new Vector3(6f, 0f, 1f), new Vector3(10f, 3f, 4f));
Show("手前が高い", new Vector3(10f, 3f, 4f), new Vector3(6f, 0f, 1f));
Show("高い所の段", new Vector3(-2f, 9f, -5f), new Vector3(-5f, 6f, -1f));

static void Show(string name, Vector3 near, Vector3 far)
{
    WallEnd end = new WallEnd(near, far);
    Console.WriteLine($"[{name}]");
    ShowPoint("手前", end.NearBase);
    ShowPoint("向こう", end.FarBase);
    Print($"上端 {end.TopY:F3}");
}

static void ShowPoint(string name, Vector3 p)
{
    Console.WriteLine($"{name}の底");
    Print($" {p.x:F3} {p.y:F3} {p.z:F3}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// 壁の左端または右端。near と far は、ゆらした後の地形の点
struct WallEnd
{
    public Vector3 NearBase, FarBase;
    public float TopY;

    public WallEnd(Vector3 near, Vector3 far)
    {
        Vector3 center = HexMetrics.WallLerp(near, far);
        Vector3 offset = HexMetrics.WallThicknessOffset(near, far);
        NearBase = center - offset;
        FarBase = center + offset;
        TopY = center.y + HexMetrics.WallHeight;
    }
}

static class HexMetrics
{
    public const float WallHeight = 3f;
    public const float WallThickness = 0.75f;
    public const float WallElevationOffset = 1f / 3f;

    public static Vector3 WallLerp(Vector3 near, Vector3 far)
    {
        near.x += (far.x - near.x) * 0.5f;
        near.z += (far.z - near.z) * 0.5f;
        float fraction = near.y < far.y
            ? WallElevationOffset : 1f - WallElevationOffset;
        near.y += (far.y - near.y) * fraction;
        return near;
    }

    public static Vector3 WallThicknessOffset(Vector3 near, Vector3 far)
    {
        float x = far.x - near.x;
        float z = far.z - near.z;
        float length = MathF.Sqrt(x * x + z * z);
        float scale = WallThickness * 0.5f / length;
        return new Vector3(x * scale, 0f, z * scale);
    }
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

    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.x + b.x, a.y + b.y, a.z + b.z);

    public static Vector3 operator -(Vector3 a, Vector3 b) =>
        new Vector3(a.x - b.x, a.y - b.y, a.z - b.z);
}
