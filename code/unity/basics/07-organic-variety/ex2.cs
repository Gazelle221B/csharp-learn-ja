using static SmallMath;

// 部品の「上」の向きを変えて、たるみの軸と角度を調べます。
// 見やすいように、最大のたるみ角は度のまま使います。
ShowSag("真上", new float3(0f, 1f, 0f), 20f);
ShowSag("斜め", new float3(0.6f, 0.8f, 0f), 20f);
ShowSag("真横", new float3(0f, 0f, 1f), 20f);
ShowSag("斜め2", new float3(0.36f, 0.8f, 0.48f), 15f);

static void ShowSag(string name, float3 upAxis, float maxSagAngle)
{
    float3 sagAxis = cross(up(), upAxis);
    float sagAngle = 0f;
    float sagMagnitude = length(sagAxis);
    // 真上を向くと長さが 0 になり、割り算ができない
    if (sagMagnitude > 0f)
    {
        sagAxis /= sagMagnitude;
        sagAngle = maxSagAngle * sagMagnitude;
    }

    Console.WriteLine(FormattableString.Invariant(
        $"{name}: 軸 ({sagAxis.x:F1}, {sagAxis.y:F1}, {sagAxis.z:F1})"));
    Console.WriteLine(FormattableString.Invariant(
        $"{name}: 角度 {sagAngle:F1} 度"));
}

// Unity の命令と型の代わりに、ここだけの小さなものを用意しています。
static class SmallMath
{
    public static float3 up() => new float3(0f, 1f, 0f);

    public static float3 cross(float3 a, float3 b) => new float3(
        a.y * b.z - a.z * b.y,
        a.z * b.x - a.x * b.z,
        a.x * b.y - a.y * b.x);

    public static float length(float3 v) =>
        MathF.Sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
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

    public static float3 operator /(float3 v, float s) =>
        new float3(v.x / s, v.y / s, v.z / s);
}
