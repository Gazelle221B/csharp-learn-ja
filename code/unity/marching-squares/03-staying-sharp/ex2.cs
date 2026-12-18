// セルは左下の隅 a が (1, 1)、右上の隅 d が (2, 2)
Vector2 a = new Vector2(1f, 1f), d = new Vector2(2f, 2f);

Show("直角", 1.3f, new Vector2(1f, 0f), 1.4f, new Vector2(0f, 1f));
Show("傾いた角", 1.7f, new Vector2(0.8f, 0.6f),
    1.5f, new Vector2(0.28f, 0.96f));
Show("上へはみ出す", 1.5f, new Vector2(0.96f, -0.28f),
    1.8f, new Vector2(-0.28f, 0.96f));
Show("右へはみ出す", 1.8f, new Vector2(0.96f, -0.28f),
    1.5f, new Vector2(-0.28f, 0.96f));
Show("右と上へはみ出す", 1.8f, new Vector2(0.96f, -0.28f),
    1.8f, new Vector2(-0.28f, 0.96f));
Show("隅 a より左", 1.2f, new Vector2(0.6f, 0.8f),
    1.7f, new Vector2(0f, 1f));
Show("隅 a より下", 1.7f, new Vector2(1f, 0f),
    1.2f, new Vector2(0.8f, 0.6f));
Show("左の辺の上", 1.4f, new Vector2(0.6f, 0.8f),
    1.5f, new Vector2(1f, 0f));
Show("下の辺の上", 1.4f, new Vector2(0f, 1f),
    1.5f, new Vector2(0.5f, 0.866f));
Show("平行", 1.4f, new Vector2(0.6f, 0.8f), 1.6f, new Vector2(0.6f, 0.8f));

// 下辺の交点の X と、左辺の交点の Y を、それぞれの法線と一緒に渡す
void Show(string title, float bottom, Vector2 n1, float left, Vector2 n2)
{
    Vector2 point = ComputeIntersection(
        new Vector2(bottom, a.y), n1, new Vector2(a.x, left), n2);
    Console.WriteLine($"[{title}]");
    Console.WriteLine($"接線の交点 {point}");
    bool usable = ClampToCellMaxMax(ref point, a, d);
    Console.WriteLine(usable ? $"角の点 {point}" : "三角形に戻す");
}

static Vector2 ComputeIntersection(
    Vector2 p1, Vector2 n1, Vector2 p2, Vector2 n2)
{
    // 2 本目の接線が進む向き
    Vector2 d2 = new Vector2(n2.y, -n2.x);
    float denominator = Dot(n1, d2);
    if (MathF.Abs(denominator) < 0.000001f)
    {
        return new Vector2((p1.x + p2.x) / 2f, (p1.y + p2.y) / 2f);
    }
    Vector2 p1ToP2 = new Vector2(p2.x - p1.x, p2.y - p1.y);
    float u2 = -Dot(n1, p1ToP2) / denominator;
    return new Vector2(p2.x + d2.x * u2, p2.y + d2.y * u2);
}

// 左下の隅 a だけが塗られたセルで、角の点が使えるかを調べる
static bool ClampToCellMaxMax(ref Vector2 point, Vector2 min, Vector2 max)
{
    if (point.x <= min.x || point.y <= min.y) return false;
    if (point.x > max.x) point.x = max.x;
    if (point.y > max.y) point.y = max.y;
    return true;
}

static float Dot(Vector2 a, Vector2 b) => a.x * b.x + a.y * b.y;

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct Vector2
{
    public float x, y;

    public Vector2(float x, float y)
    {
        this.x = x;
        this.y = y;
    }

    public override string ToString() =>
        FormattableString.Invariant($"{x:F3} {y:F3}");
}
