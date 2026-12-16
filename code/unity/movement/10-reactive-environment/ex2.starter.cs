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
    // TODO: t が 0 なら from、1 なら to になる高さを返す
    return 0f;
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
        // TODO: 1 回に進む量を、fixedDeltaTime と duration から求める
        // TODO: reversed に合わせて、value を減らすか増やす
        // TODO: 端を越えたら、越えた分だけ戻して向きを変える

    }
}
