// 設定した待ち時間と、一周ごとに増やす倍率です。
ShowCycles(0.9f, 0.25f, 4);
ShowCycles(1.2f, 0.5f, 3);

static void ShowCycles(float cooldown, float cycleSpeedUp, int cycles)
{
    Console.WriteLine(FormattableString.Invariant(
        $"待ち {cooldown:F1} 秒、増加 {cycleSpeedUp:F2}"));
    for (int cycle = 0; cycle < cycles; cycle++)
    {
        // TODO: この周回の時計の倍率と、実際に待つ秒数を求める
        float timeScale = 0f;
        float wait = 0f;
        Console.WriteLine(FormattableString.Invariant(
            $"{cycle + 1} 周目 {timeScale:F2} 倍 {wait:F2} 秒"));
    }
}
