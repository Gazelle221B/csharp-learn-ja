Show("右", new float2(1f, 0f), 2f);
Show("上", new float2(0f, 1f), 2f);
Show("左下", new float2(-3f, -4f), 2f);
Show("向きのない所", new float2(0f, 0f), 1f);

static void Show(string name, float2 flow, float time)
{
    float2 uv = new float2(0.2f, 0.4f), slope = new float2(0.1f, 0.2f);
    float2 direction = GetDirection(flow);
    float2 read = GetDirectionalUV(uv, direction, 0.5f, time, 3f);
    Console.WriteLine($"[{name}]");
    Console.WriteLine($"向き {Format(direction)}");
    Console.WriteLine($"読む UV {Format(read)}");
    Console.WriteLine($"傾き {Format(RotateSlope(slope, direction))}");
}

// 長さを 1 にそろえる。向きがなければ、上向きを使う
static float2 GetDirection(float2 flow)
{
    float length = MathF.Sqrt(flow.x * flow.x + flow.y * flow.y);
    if (length == 0f) return new float2(0f, 1f);
    return new float2(flow.x / length, flow.y / length);
}

// 流れの向き d に合わせて、模様を読む座標を回す
static float2 GetDirectionalUV(float2 uv, float2 d, float speed,
    float time, float tiling)
{
    float u = d.y * uv.x - d.x * uv.y;
    float v = d.x * uv.x + d.y * uv.y - time * speed;
    return new float2(u * tiling, v * tiling);
}

// 読み出した傾きを、見える模様の向きへ回す
static float2 RotateSlope(float2 slope, float2 d)
{
    return new float2(
        d.y * slope.x + d.x * slope.y,
        -d.x * slope.x + d.y * slope.y);
}

static string Format(float2 v) => $"{Round(v.x)} {Round(v.y)}";

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F3}");

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct float2
{
    public float x, y;

    public float2(float x, float y)
    {
        this.x = x;
        this.y = y;
    }
}
