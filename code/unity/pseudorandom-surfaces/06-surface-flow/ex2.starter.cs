Show("北の端", new float3(0f, 1.3f, 0f), 0.5f);
Show("横の面", new float3(0.9f, 0f, 1.2f), 0.5f);
Show("南の斜面", new float3(-0.2f, -0.6f, 0.3f), 0.15f);

static void Show(string name, float3 current, float displacement)
{
    // TODO: 中心から見た、長さ 1 の向きにする
    float3 p = current;
    Sample noise = GetNoise(p);
    float h = noise.v * displacement;
    float3 slope = GetSurfaceSlope(p, h, noise.derivatives * displacement);
    float3 curl = GetCurl(p, slope);

    Console.WriteLine($"[{name}]");
    Console.WriteLine($"面の高さ {Round(h)}");
    Console.WriteLine($"位置 {Format(GetPosition(p, h))}");
    Console.WriteLine($"傾き {Format(slope)}");
    Console.WriteLine($"下る {Format(GetDownhill(slope))}");
    Console.WriteLine($"回る {Format(curl)}");
    Console.WriteLine("傾きと回る向きの内積");
    Console.WriteLine($" {Round(dot(slope, curl))}");
}

// 粒の中心を、面より 0.05 だけ外へ置く
static float3 GetPosition(float3 p, float h)
{
    // TODO: 向き p に、粒の中心までの半径を掛ける
    return p;
}

// 面に沿う傾きを求める
static float3 GetSurfaceSlope(float3 p, float h, float3 derivatives)
{
    // TODO: 面の半径で割ってから、外向き p に沿う分を取り除く
    return derivatives;
}

// 低い方へ進む速度
static float3 GetDownhill(float3 slope)
{
    // TODO: 傾きの向きを反対にする
    return slope;
}

// 同じ高さに沿って回る速度
static float3 GetCurl(float3 p, float3 slope)
{
    // TODO: その場所の外向き p を軸にして、傾きを横へ向ける
    return slope;
}

// ノイズの代わりに、手でも確かめられる模様を使う
static Sample GetNoise(float3 p) => new Sample
{
    v = 0.75f * p.x + 1.5f * p.y + p.z + 0.8f * p.x * p.z - 1f,
    derivatives = new float3(0.75f + 0.8f * p.z, 1.5f, 1f + 0.8f * p.x)
};

static float dot(float3 a, float3 b) => a.x * b.x + a.y * b.y + a.z * b.z;

static float3 normalize(float3 v) => v / MathF.Sqrt(dot(v, v));

static float3 cross(float3 a, float3 b) => new float3(
    a.y * b.z - a.z * b.y,
    a.z * b.x - a.x * b.z,
    a.x * b.y - a.y * b.x);

static string Format(float3 v) => $"{Round(v.x)} {Round(v.y)} {Round(v.z)}";

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F3}");

// 高さと、三方向の傾き
struct Sample
{
    public float v;
    public float3 derivatives;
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

    public static float3 operator -(float3 a, float3 b) =>
        new float3(a.x - b.x, a.y - b.y, a.z - b.z);

    public static float3 operator *(float3 a, float s) =>
        new float3(a.x * s, a.y * s, a.z * s);

    public static float3 operator /(float3 a, float s) =>
        new float3(a.x / s, a.y / s, a.z / s);
}
