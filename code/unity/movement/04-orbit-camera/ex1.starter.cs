// 球は 8 の場所で止まり、注目点は 0 から追いかけます。
// ずれを Focus Radius までに抑える処理は、ここでは省いています。
Follow("0.5 秒ごとに 2 回", 0.5f, 2);
Follow("0.25 秒ごとに 4 回", 0.25f, 4);

static void Follow(string name, float deltaTime, int count)
{
    const float focusCentering = 0.75f;
    float target = 8f;
    float focusPoint = 0f;
    Console.WriteLine(name);
    for (int i = 0; i < count; i++)
    {
        // TODO: 今回のあとに残す、ずれの割合 t を求める
        float t = 1f;
        // TODO: Lerp で、注目点を球の位置 target へ近づける

        if (i == 0) Show("1 回目", focusPoint);
    }

    Show("1 秒後", focusPoint);
}

// Vector3.Lerp と同じ考え方。t が 0 なら a、1 なら b になる
static float Lerp(float a, float b, float t) => a + (b - a) * t;

static void Show(string name, float value)
{
    Console.WriteLine(FormattableString.Invariant($"{name}: {value:F2}"));
}
