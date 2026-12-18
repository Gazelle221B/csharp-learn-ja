Show(5f, 9f, 0.25f);
Show(5f, 13f, 0.25f);
Show(5f, 9f, 0.15f);
Show(6f, 6f, 0.8f);
Show(2f, 6.5f, 0.8f);

// 水面までの奥行き、背景までの奥行き、霧の密度を受け取る
static void Show(float surfaceDepth, float backgroundDepth, float density)
{
    float3 water = new float3(0.1f, 0.3f, 0.5f);
    float3 background = new float3(0.8f, 0.6f, 0.2f);
    float length = GetWaterLength(surfaceDepth, backgroundDepth);
    float visibility = GetVisibility(length, density);
    float3 color = new float3(
        Mix(water.x, background.x, visibility),
        Mix(water.y, background.y, visibility),
        Mix(water.z, background.z, visibility));
    Console.WriteLine(FormattableString.Invariant(
        $"[水面 {surfaceDepth:F1}・背景 {backgroundDepth:F1}]"));
    Console.WriteLine(FormattableString.Invariant($"密度 {density:F2}"));
    Console.WriteLine($"水中の長さ {Round(length)}");
    Console.WriteLine($"残る背景 {Round(visibility)}");
    Console.WriteLine($"色 {Format(color)}");
}

// 水の中を通る長さ
static float GetWaterLength(float surfaceDepth, float backgroundDepth)
{
    // TODO: 二つの奥行きの差を求める
    return backgroundDepth;
}

// 背景の色が残る割合
static float GetVisibility(float length, float density)
{
    // TODO: 長く通るほど 0 に近づく割合を、2 のべき乗で求める
    return 1f;
}

// 一つの色の成分を混ぜる。割合 0 なら水、1 なら背景の色
static float Mix(float water, float background, float visibility)
{
    // TODO: 水の色から背景の色へ、visibility の割合だけ近づける
    return water;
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
