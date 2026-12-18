// 色は R, G, B の順。最後の二つは、元の UV と時刻
Show("流れに乗る", new float3(0.6f, 0.45f, 0.75f), 1f,
    new float2(0.6f, 0.4f), 0.25f);
Show("流れを弱める", new float3(0.6f, 0.45f, 0.75f), 0.2f,
    new float2(0.6f, 0.4f), 0.25f);
Show("反対へ流す", new float3(0.6f, 0.45f, 0.75f), -1f,
    new float2(0.6f, 0.4f), 0.25f);
Show("止まった所", new float3(0.5f, 0.5f, 0f), 1f,
    new float2(0.3f, 0.8f), 2f);
Show("左上へ流れる", new float3(0.2f, 0.9f, 0.8f), 0.5f,
    new float2(0.1f, 0.7f), 1.5f);

static void Show(string name, float3 color, float strength,
    float2 uv, float time)
{
    float2 flow = GetFlow(color, strength);
    Console.WriteLine($"[{name}]");
    Console.WriteLine($"流れ {Format(flow)}");
    Console.WriteLine($"速さ {Round(GetSpeed(color, strength))}");
    Console.WriteLine($"読む UV {Format(MoveUV(uv, flow, time))}");
}

// 画像の赤と緑から、横と縦の流れを取り出す
static float2 GetFlow(float3 color, float strength)
{
    return new float2(
        (color.x * 2f - 1f) * strength,
        (color.y * 2f - 1f) * strength);
}

// 青は 0〜1 のまま使う
static float GetSpeed(float3 color, float strength)
{
    return color.z * strength;
}

static float2 MoveUV(float2 uv, float2 flow, float time)
{
    return new float2(uv.x - flow.x * time, uv.y - flow.y * time);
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
