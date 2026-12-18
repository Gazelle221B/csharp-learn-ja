using static SmallMath;

// ひし形 0 は Z = -1 と X = 1、ひし形 1 は X = 1 と Z = 1 の間
float3 back = new float3(0f, 0f, -1f);
float3 right = new float3(1f, 0f, 0f);
float3 forward = new float3(0f, 0f, 1f);

Console.WriteLine("[ひし形 0・解像度 4]");
Show(4, 1, 2, back, right);
Show(4, 1, 3, back, right);
Show(4, 2, 1, back, right);
Show(4, 3, 2, back, right);
Console.WriteLine("[ひし形 1・解像度 3]");
Show(3, 1, 1, right, forward);
Show(3, 2, 2, right, forward);

static float3 GetPosition(int r, int u, int v, float3 left, float3 right)
{
    float h = u + v;
    float fraction = v <= r - u ? v / h : (r - u) / (2f * r - h);
    // 南極から、子午線に沿って進んだ角度
    float climb = MathF.PI * h / (2f * r);
    float3 height = new float3(0f, -MathF.Cos(climb), 0f);
    float3 pRight = height + right * MathF.Sin(climb);
    float3 pLeft = height + left * MathF.Sin(climb);

    // 右の点から左の点へ、球の表面に沿って回す
    float3 axis = normalize(cross(pRight, pLeft));
    float angle = MathF.Acos(Math.Clamp(dot(pRight, pLeft), -1f, 1f));
    return mul(quaternion.AxisAngle(axis, angle * fraction), pRight);
}

static void Show(int r, int u, int v, float3 left, float3 right)
{
    float3 p = GetPosition(r, u, v, left, right);
    Console.WriteLine($"列 {u} の段 {v}");
    Console.WriteLine($"{Round(p.x)} {Round(p.y)} {Round(p.z)}");
    float length = MathF.Sqrt(dot(p, p));
    if (MathF.Abs(length - 1f) > 0.001f)
        Console.WriteLine($"半径が 1 ではない: {Round(length)}");
}

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.0001f ? 0f : value):F3}");

// Unity の命令と型の代わりに、ここだけの小さなものを用意しています。
static class SmallMath
{
    public static float dot(float3 a, float3 b) =>
        a.x * b.x + a.y * b.y + a.z * b.z;

    public static float3 cross(float3 a, float3 b) => new float3(
        a.y * b.z - a.z * b.y,
        a.z * b.x - a.x * b.z,
        a.x * b.y - a.y * b.x);

    public static float3 normalize(float3 v) =>
        v * (1f / MathF.Sqrt(dot(v, v)));

    // 軸の周りに、点を角度のぶんだけ回す
    public static float3 mul(quaternion q, float3 p) =>
        p * MathF.Cos(q.angle) + cross(q.axis, p) * MathF.Sin(q.angle)
            + q.axis * (dot(q.axis, p) * (1f - MathF.Cos(q.angle)));
}

// ここでは、軸と角度(ラジアン)をそのまま覚えておく
struct quaternion
{
    public float3 axis;
    public float angle;

    public static quaternion AxisAngle(float3 axis, float angle) =>
        new quaternion { axis = axis, angle = angle };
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

    public static float3 operator *(float3 a, float s) =>
        new float3(a.x * s, a.y * s, a.z * s);
}
