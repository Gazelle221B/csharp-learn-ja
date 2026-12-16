const float from = 1f;
const float to = 4f;

AutomaticSlider slider = new AutomaticSlider();
for (int i = 1; i <= 9; i++)
{
    slider.FixedUpdate();
    float height = Interpolate(slider.Value);
    Console.WriteLine(FormattableString.Invariant(
        $"{i}: {slider.Value:F3}、高さ {height:F3}"));
}

static float Interpolate(float t)
{
    return from + (to - from) * t;
}

class AutomaticSlider
{
    // 見やすいように、物理の 1 回分を 0.75 秒とする
    const float fixedDeltaTime = 0.75f;
    const float duration = 2f;
    float value;
    bool reversed;

    public float Value => value;

    public void FixedUpdate()
    {
        float delta = fixedDeltaTime / duration;
        if (reversed)
        {
            value -= delta;
            if (value <= 0f)
            {
                // 0 を越えた分だけ、反対へ戻す
                value = -value;
                reversed = false;
            }
        }
        else
        {
            value += delta;
            if (value >= 1f)
            {
                // 1 を越えた分だけ、反対へ戻す
                value = 2f - value;
                reversed = true;
            }
        }
    }
}
