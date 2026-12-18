Show("球", new float3(0.6f, 0.8f, 0f), 0.25f, false);
Show("球", new float3(0.6f, 0.8f, 0f), -0.25f, false);
Show("球", new float3(0.48f, -0.6f, -0.64f), 0.4f, false);
Show("球", new float3(0f, 1f, 0f), 0f, false);
Show("平面", new float3(0.3f, 0f, -0.4f), 0.25f, true);
Show("平面", new float3(-0.5f, 0f, 0.2f), -0.35f, true);

static void Show(string name, float3 vertex, float h, bool isPlane)
{
    float3 p = MoveVertex(vertex, h, isPlane);
    Console.WriteLine(FormattableString.Invariant($"[{name}・変位 {h:F2}]"));
    Console.WriteLine($"位置 {Format(p)}");
    Console.WriteLine($"色へ渡す数 {Round(GetColorValue(p, isPlane))}");
}

// 変位 h を使って、頂点を動かす
static float3 MoveVertex(float3 p, float h, bool isPlane)
{
    if (isPlane) return new float3(p.x, h, p.z);
    float radius = 1f + h;
    return new float3(p.x * radius, p.y * radius, p.z * radius);
}

// 動かした後の位置から、増減した分だけを取り出す
static float GetColorValue(float3 p, bool isPlane)
{
    if (isPlane) return p.y;
    return MathF.Sqrt(p.x * p.x + p.y * p.y + p.z * p.z) - 1f;
}

static string Format(float3 v) => $"{Round(v.x)} {Round(v.y)} {Round(v.z)}";

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F3}");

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
