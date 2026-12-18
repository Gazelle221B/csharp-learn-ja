using static SmallMath;

float3 origin = new float3(-1f, 0f, 1f);

Show("床の中央", new float3(0f, 0f, 0f), 0.1f, 1.2f);
Show("中央から右と手前", new float3(0.5f, 0f, -0.25f), 0.1f, 0.8f);
Show("同じ点の少し後", new float3(0.5f, 0f, -0.25f), 0.1f, 2f);
Show("波の中心", origin, 0.1f, 0.8f);
Show("高さ 0.2・振幅 0", new float3(0.5f, 0.2f, -0.25f), 0f, 0.8f);

static void Ripple(float3 positionIn, float3 origin,
    float period, float speed, float amplitude, float time,
    out float3 positionOut, out float3 normalOut, out float3 tangentOut)
{
    float3 p = positionIn - origin;
    float d = length(p);
    float f = 2f * MathF.PI * period * (d - speed * time);
    positionOut = positionIn
        + new float3(0f, amplitude * MathF.Sin(f), 0f);
    // 波の中心では d が 0 になるので、割る数に下限を付ける
    float slope = 2f * MathF.PI * amplitude * period * MathF.Cos(f)
        / MathF.Max(d, 0.0001f);
    tangentOut = new float3(1f, slope * p.x, 0f);
    normalOut = cross(new float3(0f, slope * p.z, 1f), tangentOut);
}

void Show(string name, float3 point, float amplitude, float time)
{
    Ripple(point, origin, 3f, 0.1f, amplitude, time,
        out float3 position, out float3 normal, out float3 tangent);
    Console.WriteLine($"[{name}]");
    Console.WriteLine($"位置 {Format(position)}");
    Console.WriteLine($"接線 {Format(tangent)}");
    Console.WriteLine($"法線 {Format(normal)}");
}

static string Format(float3 v) =>
    $"{Round(v.x)} {Round(v.y)} {Round(v.z)}";

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.0001f ? 0f : value):F3}");

// Unity の命令と型の代わりに、ここだけの小さなものを用意しています。
static class SmallMath
{
    public static float length(float3 v) =>
        MathF.Sqrt(v.x * v.x + v.y * v.y + v.z * v.z);

    public static float3 cross(float3 a, float3 b) => new float3(
        a.y * b.z - a.z * b.y,
        a.z * b.x - a.x * b.z,
        a.x * b.y - a.y * b.x);
}

struct float3
{
    public float x, y, z;

    public float3(float x, float y, float z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    public static float3 operator +(float3 a, float3 b) =>
        new float3(a.x + b.x, a.y + b.y, a.z + b.z);

    public static float3 operator -(float3 a, float3 b) =>
        new float3(a.x - b.x, a.y - b.y, a.z - b.z);
}
