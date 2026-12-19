Show(160f, 50f, 1);
Show(-20f, 30f, 0);
Show(30f, 200f, 2);

static void Show(float x, float z, int elevation)
{
    Vector3 center = new Vector3(x, 0f, z);
    center.y = HexMetrics.GetCellHeight(center, elevation);
    Print($"[標高 {elevation}]");
    Print($"セルの高さ {center.y:F2}");

    // 中心と、東の辺の両端をずらす
    Vector3 first = new Vector3(x + 7f, center.y, z + 4f);
    Vector3 second = new Vector3(x + 7f, center.y, z - 4f);
    foreach (Vector3 point in new[] { center, first, second })
    {
        Vector3 p = HexMetrics.Perturb(point);
        Print($"{p.x:F2} {p.y:F2} {p.z:F2}");
    }
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class HexMetrics
{
    public const float CellPerturbStrength = 4f;
    public const float ElevationPerturbStrength = 1.5f;
    public const float NoiseScale = 0.003f;
    public const float ElevationStep = 3f;

    public static NoiseSample SampleNoise(Vector3 position)
    {
        // TODO: 盤の X と Z を縮めて、画像を読む座標にする
        return NoiseImage.Read(0f, 0f);
    }

    public static Vector3 Perturb(Vector3 position)
    {
        // TODO: 赤で X を、青で Z を、両方の向きへずらす

        return position;
    }

    public static float GetCellHeight(Vector3 center, int elevation)
    {
        // TODO: 標高から決まる高さへ、緑のゆらぎを足す
        return 0f;
    }
}

struct NoiseSample
{
    public float r, g, b;

    public NoiseSample(float r, float g, float b)
    {
        this.r = r;
        this.g = g;
        this.b = b;
    }
}

// 計算用の小さな画像。座標が 1 進むたびに、同じ模様を繰り返す
static class NoiseImage
{
    public static NoiseSample Read(float u, float v)
    {
        bool right = u - MathF.Floor(u) >= 0.5f;
        bool top = v - MathF.Floor(v) >= 0.5f;
        if (top)
            return right ? new NoiseSample(0.3f, 0.9f, 0.6f)
                : new NoiseSample(1f, 0.1f, 0.4f);
        return right ? new NoiseSample(0.1f, 0.6f, 1f)
            : new NoiseSample(0.75f, 0.75f, 0.25f);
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
}
