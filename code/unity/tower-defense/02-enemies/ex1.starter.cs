// 一秒に 4 体の速さです。
float spawnSpeed = 4f;
float spawnProgress = 0f;

foreach (float deltaTime in new[] { 0.3125f, 0.1875f, 0.125f, 0.9375f })
{
    int count = 0;
    // TODO: この行の下で、進み具合を今回の更新の分だけ増やす

    // TODO: 何体分もたまったときに、一体で終わらないように直す
    if (spawnProgress >= 1f)
    {
        spawnProgress -= 1f;
        count++;
    }
    Console.WriteLine(FormattableString.Invariant(
        $"{deltaTime:F4} 秒: {count} 体、残り {spawnProgress:F2}"));
}
