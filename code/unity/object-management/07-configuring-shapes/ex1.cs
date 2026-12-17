Console.WriteLine("0〜1 に収める");
Show(0.25f, 0.75f, 0f, 1f);
Show(-0.5f, 1.5f, 0f, 1f);
Show(0.75f, 0.25f, 0f, 1f);
Show(0.5f, -0.25f, 0f, 1f);
Show(1.5f, 1.25f, 0f, 1f);
Show(0f, 0.25f, 0f, 1f);
Console.WriteLine("0.5〜2 に収める");
Show(0.75f, 1.5f, 0.5f, 2f);
Show(0.25f, 2.5f, 0.5f, 2f);
Show(0f, 0.25f, 0.5f, 2f);
Show(1.5f, 0.75f, 0.5f, 2f);

static void Show(
    float minValue, float maxValue, float limitMin, float limitMax)
{
    string before = Format(minValue, maxValue);
    if (minValue < limitMin) minValue = limitMin;
    else if (minValue > limitMax) minValue = limitMax;

    // 直した後の最小値と比べるので、左右が入れ替わらない
    if (maxValue < minValue) maxValue = minValue;
    else if (maxValue > limitMax) maxValue = limitMax;
    Console.WriteLine($"{before}→{Format(minValue, maxValue)}");
}

static string Format(float min, float max) => FormattableString.Invariant(
    $"{NormalizeZero(min):F2}〜{NormalizeZero(max):F2}");

// 0 に負の符号が付いても、同じ 0 として表示する
static float NormalizeZero(float value) => value == 0f ? 0f : value;
