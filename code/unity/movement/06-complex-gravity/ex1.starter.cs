const float gravity = 9.81f;
const float range = 4f;

// 平面からの高さ。負の値は平面より下側
float[] distances = { -5f, -2f, 0f, 1f, 3f, 4f, 5f };
foreach (float distance in distances)
{
    float g = GetStrength(distance);
    Console.WriteLine(FormattableString.Invariant(
        $"高さ {distance:F0}: 強さ {g:F2}"));
}

static float GetStrength(float distance)
{
    float g = gravity;
    // TODO: range を越えた上側では、0 を返す
    // TODO: 平面より上では、高いほど g を弱める

    return g;
}
