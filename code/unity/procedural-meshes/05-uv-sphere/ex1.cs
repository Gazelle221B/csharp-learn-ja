Show("正面の赤道", 0f, 0.5f);
Show("右の赤道", 0.25f, 0.5f);
Show("裏の赤道", 0.5f, 0.5f);
Show("南極", 0.3f, 0f);
Show("右前の南寄り", 0.125f, 0.25f);
Show("左の北寄り", 0.75f, 0.75f);

static float3 GetPosition(float u, float v)
{
    float a = 2f * MathF.PI * u; // 横の一周の中の角度
    float b = MathF.PI * v;      // 南極から北極までの角度
    float radius = MathF.Sin(b);
    return new float3(
        MathF.Sin(a) * radius, -MathF.Cos(b), -MathF.Cos(a) * radius);
}

static void Show(string name, float u, float v)
{
    float3 p = GetPosition(u, v);
    float length = MathF.Sqrt(p.x * p.x + p.y * p.y + p.z * p.z);
    Console.WriteLine(name);
    Console.WriteLine($"{Round(p.x)} {Round(p.y)} {Round(p.z)}");
    if (MathF.Abs(length - 1f) > 0.001f)
        Console.WriteLine($"半径が 1 ではない: {Round(length)}");
}

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.0001f ? 0f : value):F2}");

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
}
