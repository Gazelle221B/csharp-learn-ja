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
    if (distance > range) return 0f;
    float g = gravity;
    // 下側には距離の制限がないので、上側だけを弱める
    if (distance > 0f) g *= 1f - distance / range;
    return g;
}
