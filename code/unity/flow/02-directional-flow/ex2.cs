Show(new float2(0.125f, 0.1375f), 10f);
Show(new float2(-0.23f, 0.37f), 3f);

static void Show(float2 uv, float resolution)
{
    Console.WriteLine($"[UV {Format(uv)}]");
    Console.WriteLine($"区画数 {resolution}");
    Derivative a = GetGrid(uv, resolution, false);
    Derivative b = GetGrid(uv, resolution, true);
    Derivative mixed = new Derivative
    {
        x = (a.x + b.x) * 0.5f,
        y = (a.y + b.y) * 0.5f,
        height = (a.height + b.height) * 0.5f
    };
    Console.WriteLine($"傾き {Round(mixed.x)} {Round(mixed.y)}");
    Console.WriteLine($"高さ {Round(mixed.height)}");
}

// 四つの組を、重みを掛けて足す。second は二重目の格子かどうか
static Derivative GetGrid(float2 uv, float resolution, bool second)
{
    Console.WriteLine(second ? "二重目の格子" : "一重目の格子");
    Derivative sum = new Derivative();
    for (int i = 0; i < 4; i++)
    {
        // cell は、A が (0, 0)、B が (1, 0)、C が (0, 1)、D が (1, 1)
        float2 cell = new float2(i % 2, i / 2);
        float weight = GetWeight(uv.x, cell.x, resolution, second)
            * GetWeight(uv.y, cell.y, resolution, second);
        float2 center = new float2(
            GetCenter(uv.x, cell.x, resolution, second),
            GetCenter(uv.y, cell.y, resolution, second));
        char name = (char)('A' + i);
        Console.WriteLine($"{name} {Round(weight)} {Format(center)}");
        Derivative d = ReadCell(uv, cell, center, second);
        sum.x += d.x * weight;
        sum.y += d.y * weight;
        sum.height += d.height * weight;
    }
    return sum;
}

// 横か縦の一方向だけの重み。cell は、ずらした組なら 1
static float GetWeight(float position, float cell, float resolution,
    bool second)
{
    float gridShift = second ? 0.25f : 0f;
    float p = position * resolution + gridShift;
    float t = MathF.Abs(2f * (p - MathF.Floor(p)) - 1f);
    return cell == 0f ? 1f - t : t;
}

// 流れを読む区画の中央を、一方向だけ求める
static float GetCenter(float position, float cell, float resolution,
    bool second)
{
    float gridShift = second ? 0.25f : 0f;
    float offset = cell * 0.5f + gridShift;
    float shift = (1f - cell) * 0.5f - gridShift;
    return (MathF.Floor(position * resolution + offset) + shift)
        / resolution;
}

// 中央の流れに合わせて波紋を回し、傾きと高さを読む。時刻は 1 秒
static Derivative ReadCell(float2 uv, float2 cell, float2 center,
    bool second)
{
    // 流れの画像の代わりに、場所ごとに少しずつ変わる向きと速さを使う
    float angle = 2f * center.x + 3f * center.y;
    float dx = MathF.Cos(angle), dy = MathF.Sin(angle);
    float speed = (0.5f + 0.4f * center.x) * 0.1f;
    float gridShift = second ? 0.25f : 0f;
    float u = uv.x + cell.x * 0.5f + gridShift;
    float v = uv.y + cell.y * 0.5f + gridShift;
    float along = (dx * u + dy * v - speed) * (3f + speed * 50f);
    float wave = along * 4f * 2f * MathF.PI;
    float slope = 0.25f * MathF.Cos(wave);
    float scale = 0.25f + speed * 0.75f;
    return new Derivative
    {
        x = dx * slope * scale,
        y = dy * slope * scale,
        height = (0.5f + 0.4f * MathF.Sin(wave)) * scale
    };
}

static string Format(float2 v) => $"{Round(v.x)} {Round(v.y)}";

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F4}");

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
