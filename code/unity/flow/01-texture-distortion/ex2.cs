const float Speed = 0.5f;

Show("始まりの近く", 0.5f, 0f, 0f, 0.1f);
Show("何周もした後", 5.3f, 0.4f, 0f, 0.12f);
Show("変形の始まりを変える", 13.9f, 0.672f, -0.5f, 0.05f);

// speed は、画像の青から取り出した速さ
static void Show(string name, float seconds, float noise,
    float offset, float speed)
{
    float2 uv = new float2(0.6f, 0.4f), flow = new float2(0.2f, -0.1f);
    float time = GetTime(seconds, noise);
    Part a = GetPart(uv, flow, time, offset, 0f);
    Part b = GetPart(uv, flow, time, offset, 0.5f);
    Console.WriteLine($"[{name}]");
    Console.WriteLine($"時刻 {Round(time)}");
    Console.WriteLine($"A {Round(a.u)} {Round(a.v)} {Round(a.weight)}");
    Console.WriteLine($"B {Round(b.u)} {Round(b.v)} {Round(b.weight)}");

    Derivative mixed = Mix(ReadMap(a.u, a.v), a.weight,
        ReadMap(b.u, b.v), b.weight, 0.1f + speed * 9f);
    Console.WriteLine($"傾き {Round(mixed.x)} {Round(mixed.y)}");
    Console.WriteLine($"高さ {Round(mixed.height)}");
    Console.WriteLine($"法線 {Format(GetNormal(mixed))}");
}

// 秒数を模様の時刻に直す。noise は場所ごとの開始時刻のずれ
static float GetTime(float seconds, float noise)
{
    return seconds * Speed + noise;
}

// phase は、A なら 0、B なら 0.5
static Part GetPart(float2 uv, float2 flow, float time, float offset,
    float phase)
{
    const float tiling = 3f, jumpX = 6f / 25f, jumpY = 5f / 24f;
    float progress = time + phase - MathF.Floor(time + phase);
    float jumps = time - progress;
    float shift = progress + offset;
    return new Part
    {
        u = (uv.x - flow.x * shift) * tiling + phase + jumps * jumpX,
        v = (uv.y - flow.y * shift) * tiling + phase + jumps * jumpY,
        weight = 1f - MathF.Abs(1f - 2f * progress)
    };
}

// map は、傾きを 0〜1 に直して保存した値。高さ height はそのまま
static Derivative Mix(Derivative mapA, float weightA,
    Derivative mapB, float weightB, float scale)
{
    return new Derivative
    {
        x = ((mapA.x * 2f - 1f) * weightA
            + (mapB.x * 2f - 1f) * weightB) * scale,
        y = ((mapA.y * 2f - 1f) * weightA
            + (mapB.y * 2f - 1f) * weightB) * scale,
        height = (mapA.height * weightA + mapB.height * weightB) * scale
    };
}

static float3 GetNormal(Derivative d)
{
    float length = MathF.Sqrt(d.x * d.x + d.y * d.y + 1f);
    return new float3(-d.x / length, -d.y / length, 1f / length);
}

// 傾きの画像の代わりに、繰り返す波から 0〜1 の値を作る
static Derivative ReadMap(float u, float v) => new Derivative
{
    x = 0.5f + 0.3f * MathF.Sin(2f * MathF.PI * u),
    y = 0.5f + 0.2f * MathF.Cos(2f * MathF.PI * v),
    height = 0.5f + 0.4f * MathF.Sin(2f * MathF.PI * (u + v))
};

static string Format(float3 v) => $"{Round(v.x)} {Round(v.y)} {Round(v.z)}";

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F3}");

// 一枚分の読む位置と重み
struct Part
{
    public float u, v, weight;
}

// 横と縦の傾き、高さ
struct Derivative
{
    public float x, y, height;
}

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
