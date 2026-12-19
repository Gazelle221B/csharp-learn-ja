Triangle big = new Triangle(100), small = new Triangle(50);
Wire thin = new Wire(1, 1), thick = new Wire(3, 2);

Console.WriteLine("[太さ 1]");
foreach (float x in new[] { 0.5f, 1, 1.25f, 1.5f, 1.8f, 2, 3 })
    Show(thin, x);
Console.WriteLine("[太さ 3]");
foreach (float x in new[] { 3, 3.5f, 4.5f, 5 })
    Show(thick, x);

Console.WriteLine("[三つの辺]");
Print($"左の辺 {big.GetFace(thin, 11.5f, 40):F3}");
Print($"下の辺 {big.GetFace(thin, 40, 6.7f):F3}");
Print($"右の辺 {big.GetFace(thin, 96.6f, 20):F3}");
Print($"左下の角 {big.GetFace(thin, 2.5f, 2):F3}");
Print($"中 {big.GetFace(thin, 50, 40):F3}");

Console.WriteLine("[色]");
foreach (float x in new[] { 1, 1.25f, 2 })
    Console.WriteLine(big.GetColor(thin, FromLeft(x), 20));

void Show(Wire wire, float x)
{
    float a = big.GetFace(wire, FromLeft(x), 20);
    float b = small.GetFace(wire, FromLeft(x), 20);
    Print($"{x:F2}画素 {a:F3} {b:F3}");
}

// 左の辺から x 画素だけ離れた所の、横の位置（縦の位置は 20）
static float FromLeft(float x) => 5 + x * 1.25f;

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

record Wire(float Thickness, float Smoothing);

record Triangle(float Size)
{
    static readonly Vector3 wireColor = new Vector3(0.1f, 0.2f, 0.4f);
    static readonly Vector3 albedo = new Vector3(0.9f, 0.8f, 0.6f);

    // 画素の場所の重心座標。三つを足すと 1 になる
    Vector3 GetBarys(float x, float y)
    {
        float a = (x - y * 0.25f) / Size;
        float b = (y * 0.8f - x * 0.1f) / Size;
        return new Vector3(a, b, 1 - a - b);
    }

    // 隣の画素へ進むと、値がどれだけ変わるか
    static Vector3 GetFwidth(Vector3 here, Vector3 right, Vector3 below)
    {
        Vector3 dx = right - here, dy = below - here;
        return new Vector3(MathF.Abs(dx.X) + MathF.Abs(dy.X),
            MathF.Abs(dx.Y) + MathF.Abs(dy.Y),
            MathF.Abs(dx.Z) + MathF.Abs(dy.Z));
    }

    static float SmoothStep(float a, float b, float x)
    {
        float t = Math.Clamp((x - a) / (b - a), 0, 1);
        return t * t * (3 - 2 * t);
    }

    // 線の色なら 0、面の色なら 1
    public float GetFace(Wire wire, float x, float y)
    {
        Vector3 barys = GetBarys(x, y);
        Vector3 deltas =
            GetFwidth(barys, GetBarys(x + 1, y), GetBarys(x, y + 1));
        float Step(float bary, float delta) => SmoothStep(
            delta * wire.Thickness,
            delta * wire.Thickness + delta * wire.Smoothing, bary);

        return MathF.Min(Step(barys.X, deltas.X), MathF.Min(
            Step(barys.Y, deltas.Y), Step(barys.Z, deltas.Z)));
    }

    public Vector3 GetColor(Wire wire, float x, float y)
    {
        float face = GetFace(wire, x, y);
        return wireColor + (albedo - wireColor) * face;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
    public static Vector3 operator -(Vector3 a, Vector3 b) =>
        new Vector3(a.X - b.X, a.Y - b.Y, a.Z - b.Z);
    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.X * scale, a.Y * scale, a.Z * scale);

    public override string ToString() =>
        FormattableString.Invariant($"{X:F3},{Y:F3},{Z:F3}");
}
