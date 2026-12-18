Show("下の輪の 0 番", 0, -1);
Show("下の輪の 2 番", 2, -1);
Show("上の輪の 1 番", 1, 1);
Show("上の輪の 9 番", 9, 1);

Console.WriteLine("[辺の長さ]");
ShowEdge("下の輪の隣", GetCorner(0, -1), GetCorner(2, -1));
ShowEdge("下と上", GetCorner(0, -1), GetCorner(1, 1));
ShowEdge("上と北極", GetCorner(1, 1), new float3(0f, 1f, 0f));

static float3 GetCorner(int id, int ySign)
{
    float angle = 0.2f * MathF.PI * id;
    float radius = 0.4f * MathF.Sqrt(5f);
    return new float3(
        radius * MathF.Sin(angle),
        ySign * 0.2f * MathF.Sqrt(5f),
        -radius * MathF.Cos(angle));
}

static void Show(string name, int id, int ySign)
{
    float3 p = GetCorner(id, ySign);
    Console.WriteLine(name);
    Console.WriteLine($"{Round(p.x)} {Round(p.y)} {Round(p.z)}");
}

static void ShowEdge(string name, float3 a, float3 b)
{
    float x = a.x - b.x, y = a.y - b.y, z = a.z - b.z;
    float length = MathF.Sqrt(x * x + y * y + z * z);
    Console.WriteLine($"{name} {Round(length)}");
}

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.0001f ? 0f : value):F3}");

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
