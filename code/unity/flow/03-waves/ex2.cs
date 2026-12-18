Wave a = new Wave { x = 1f, z = 0f, steepness = 0.5f, length = 10f };
Wave b = new Wave { x = 0f, z = 1f, steepness = 0.25f, length = 20f };
Wave c = new Wave { x = 1f, z = 1f, steepness = 0.15f, length = 10f };
Wave flat = new Wave { x = 1f, z = 0f, steepness = 0f, length = 10f };
Wave slanted = new Wave
{
    x = 3f, z = -4f, steepness = 0.6f, length = 12f
};

Show("険しさ 0", new float3(2f, 0f, -1f), 0.5f, flat);
Show("三つの波", new float3(0f, 0f, 0f), 0f, a, b, c);
Show("時間を進める", new float3(1.5f, 0f, -2.3f), 0.8f, a, b, c);
Show("斜めの一つの波", new float3(-2f, 0f, 1f), 1.7f, slanted);

static void Show(string name, float3 point, float time, params Wave[] waves)
{
    float3 tangent = new float3(1f, 0f, 0f);
    float3 binormal = new float3(0f, 0f, 1f);
    float3 result = point;
    foreach (Wave wave in waves)
    {
        result += GetOffset(wave, point, time, ref tangent, ref binormal);
    }
    Console.WriteLine($"[{name}]");
    Console.WriteLine($"位置 {Format(result)}");
    Console.WriteLine("X 方向の接線");
    Console.WriteLine($" {Format(tangent)}");
    Console.WriteLine("Z 方向の接線");
    Console.WriteLine($" {Format(binormal)}");
    Console.WriteLine($"法線 {Format(GetNormal(tangent, binormal))}");
}

// 一つの波の移動量を返し、二本の接線へ波の差を足す
static float3 GetOffset(Wave wave, float3 point, float time,
    ref float3 tangent, ref float3 binormal)
{
    float s = wave.steepness;
    float k = 2f * MathF.PI / wave.length;
    float speed = MathF.Sqrt(9.8f / k);
    float length = MathF.Sqrt(wave.x * wave.x + wave.z * wave.z);
    float dx = wave.x / length, dz = wave.z / length;
    float f = k * (dx * point.x + dz * point.z - speed * time);
    float sine = MathF.Sin(f), cosine = MathF.Cos(f);
    tangent += new float3(
        -dx * dx * s * sine, dx * s * cosine, -dx * dz * s * sine);
    binormal += new float3(
        -dx * dz * s * sine, dz * s * cosine, -dz * dz * s * sine);
    float radius = s / k;
    return new float3(
        dx * radius * cosine, radius * sine, dz * radius * cosine);
}

static float3 GetNormal(float3 tangent, float3 binormal)
{
    return normalize(cross(binormal, tangent));
}

static float3 cross(float3 a, float3 b) => new float3(
    a.y * b.z - a.z * b.y,
    a.z * b.x - a.x * b.z,
    a.x * b.y - a.y * b.x);

static float3 normalize(float3 v)
{
    float length = MathF.Sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
    return new float3(v.x / length, v.y / length, v.z / length);
}

static string Format(float3 v) => $"{Round(v.x)} {Round(v.y)} {Round(v.z)}";

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F3}");

// 波の向き、険しさ、波長
struct Wave
{
    public float x, z, steepness, length;
}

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
}
