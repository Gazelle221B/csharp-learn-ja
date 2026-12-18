using static SmallMath;

Show("赤道の X = 1", new float3(1f, 0f, 0f));
Show("赤道の Z = -1", new float3(0f, 0f, -1f));
Show("北の斜め", normalize(new float3(1f, 1f, 1f)));
Show("南の斜め", normalize(new float3(-2f, -1f, -1f)));
Show("北極の近く", normalize(new float3(0f, 2f, 1f)));

Console.WriteLine("[極]");
// 最初のひし形の真ん中の向き
Vertex pole = new Vertex
{
    tangentXZ = new float2(MathF.Sqrt(0.5f), MathF.Sqrt(0.5f)), u = 0.125f,
};
for (int id = 0; id < 4; id++)
{
    Console.WriteLine($"{id}: U {Round(pole.u)}");
    Console.WriteLine($"接線 {Format(pole.tangentXZ)}");
    // TODO: 隣のひし形のために、接線を 90 度回し、U を進める

}

static float2 GetTangentXZ(float3 p)
{
    // TODO: 水平の向きを 90 度回し、長さを 1 にそろえる
    return new float2(1f, 0f);
}

static float2 GetTexCoord(float3 p)
{
    // TODO: 横の角度から U、縦の角度から V を求める
    return new float2(0f, 0f);
}

static void Show(string name, float3 p)
{
    float2 uv = GetTexCoord(p);
    Console.WriteLine($"[{name}]");
    Console.WriteLine($"UV {Round(uv.x)} {Round(uv.y)}");
    Console.WriteLine($"接線 {Format(GetTangentXZ(p))}");
}

static string Format(float2 v) => $"{Round(v.x)} {Round(v.y)}";

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.0001f ? 0f : value):F3}");

struct Vertex
{
    public float2 tangentXZ;
    public float u;
}

// Unity の命令と型の代わりに、ここだけの小さなものを用意しています。
static class SmallMath
{
    public static float3 normalize(float3 v)
    {
        float length = MathF.Sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
        return new float3(v.x / length, v.y / length, v.z / length);
    }
}

// 接線では、x に X 成分、y に Z 成分を入れる
struct float2
{
    public float x, y;

    public float2(float x, float y)
    {
        this.x = x;
        this.y = y;
    }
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
}
