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
        // TODO: 中心線から両側へ離した点と、上端の高さを求める
        NearBase = center;
        FarBase = center;
        TopY = 0f;
    }
}

static class HexMetrics
{
    public const float WallHeight = 3f;
    public const float WallThickness = 0.75f;
    public const float WallElevationOffset = 1f / 3f;

    public static Vector3 WallLerp(Vector3 near, Vector3 far)
    {
        // TODO: X と Z は半分ずつ混ぜる

        // TODO: Y は、低い側から 1/3 の高さに決める

        return near;
    }

    public static Vector3 WallThicknessOffset(Vector3 near, Vector3 far)
    {
        // TODO: 水平な向きの長さを 1 にし、厚さの半分を掛ける
        return new Vector3(0f, 0f, 0f);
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
