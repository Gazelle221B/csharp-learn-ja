Show(0f, 0.5f, 10f, 0f);
Show(2.5f, 0.5f, 10f, 0f);
Show(2.5f, 0.25f, 10f, 0f);
Show(3f, 0.5f, 40f, 1.2f);
Show(-4f, 0.3f, 16f, 0.7f);

// 元の X、険しさ、波長、秒数から、一つの波で動いた点を求める
static void Show(float x, float steepness, float wavelength, float time)
{
    float k = 2f * MathF.PI / wavelength;
    float radius = GetRadius(steepness, k);
    float speed = GetSpeed(k);
    Console.WriteLine(FormattableString.Invariant(
        $"[X {x:F1}・{time:F1} 秒]"));
    Console.WriteLine(FormattableString.Invariant(
        $"険しさ {steepness:F2}・波長 {wavelength}"));
    Console.WriteLine($"半径 {Round(radius)}");
    Console.WriteLine($"速さ {Round(speed)}");
    Console.WriteLine($"一周 {Round(wavelength / speed)} 秒");
    float f = k * (x - speed * time);
    float movedX = x + radius * MathF.Cos(f);
    float movedY = radius * MathF.Sin(f);
    Console.WriteLine($"位置 {Round(movedX)} {Round(movedY)}");
}

// 険しさから、点が回る円の半径を求める
static float GetRadius(float steepness, float k)
{
    return steepness / k;
}

// 深い水で、波の山が進む速さ
static float GetSpeed(float k)
{
    return MathF.Sqrt(9.8f / k);
}

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F3}");
