const float from = 1f;
const float to = 4f;

// 端から端までの秒数と、物理を進める回数の順です。
Move("2 秒で端へ", 2f, 6);
Move("0.75 秒で端へ", 0.75f, 2);
Move("0.25 秒で端へ", 0.25f, 2);

static void Move(string name, float duration, int count)
{
    AutomaticSlider slider = new AutomaticSlider(duration);
    Console.WriteLine(name);
    for (int i = 1; i <= count; i++)
    {
        slider.FixedUpdate();
        float height = Interpolate(slider.Value);
        string direction = slider.Reversed ? "下へ" : "上へ";
        // 0 の前に - が付かないように、0 を足してから表示する
        Console.WriteLine(FormattableString.Invariant(
            $"{i}: {slider.Value + 0f:F3}、高さ {height:F3}、{direction}"));
    }
}

static float Interpolate(float t)
{
    return from + (to - from) * t;
}

class AutomaticSlider
{
    // 見やすいように、物理の 1 回分を 0.75 秒とする
    const float fixedDeltaTime = 0.75f;
    readonly float duration;
    float value;
    bool reversed;

    public float Value => value;
    public bool Reversed => reversed;

    public AutomaticSlider(float duration)
    {
        this.duration = duration;
    }

    public void FixedUpdate()
    {
        float delta = fixedDeltaTime / duration;
        if (reversed)
        {
            value -= delta;
            if (value <= 0f)
            {
                // 越えた分だけ戻す。戻しすぎたら 1 で止める
                value = MathF.Min(1f, -value);
                reversed = false;
            }
        }
        else
        {
            value += delta;
            if (value >= 1f)
            {
                // 越えた分だけ戻す。戻しすぎたら 0 で止める
                value = MathF.Max(0f, 2f - value);
                reversed = true;
            }
        }
    }
}
