Console.WriteLine("[解像度 4 の列 1]");
ShowColumn(4, 1);
Console.WriteLine("[解像度 4 の列 3]");
ShowColumn(4, 3);

// 赤道の左の角が Z = -1、右の角が X = 1 のひし形
static void ShowColumn(int resolution, int u)
{
    float3 down = new float3(0f, -1f, 0f), up = new float3(0f, 1f, 0f);
    float3 left = new float3(0f, 0f, -1f), right = new float3(1f, 0f, 0f);
    float across = (float)u / resolution;

    // 南極側の面で、この列が始まる点と終わる点
    float3 bottomStart = lerp(down, right, across);
    float3 bottomEnd = left + (right - down) * across;
    // 北極側の面で、この列が始まる点と終わる点
    float3 topStart = right + (up - left) * (across - 1f);
    float3 topEnd = lerp(left, up, across);

    for (int v = 1; v < resolution; v++)
    {
        float t = (float)v / resolution;
        // 折れ目(赤道)までは、まだ南極側の面の上にある
        float3 p = v <= resolution - u
            ? lerp(bottomStart, bottomEnd, t)
            : lerp(topStart, topEnd, t);
        Console.WriteLine(FormattableString.Invariant(
            $"段 {v}: {p.x:F2} {p.y:F2} {p.z:F2}"));
        float sum = MathF.Abs(p.x) + MathF.Abs(p.y) + MathF.Abs(p.z);
        if (MathF.Abs(sum - 1f) > 0.001f)
            Console.WriteLine("八面体の面から外れた");
    }
}

static float3 lerp(float3 a, float3 b, float t) => a + (b - a) * t;

// Unity の型の代わりに、ここだけの小さな型を用意しています。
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

    public static float3 operator *(float3 a, float s) =>
        new float3(a.x * s, a.y * s, a.z * s);
}
