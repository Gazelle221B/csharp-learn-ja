// 一秒に 4 体の速さです。
float spawnSpeed = 4f;
float spawnProgress = 0f;

foreach (float deltaTime in new[] { 0.3125f, 0.1875f, 0.125f, 0.9375f })
{
    int count = 0;
    spawnProgress += spawnSpeed * deltaTime;
    // 長い更新では何体分もたまるので、1 未満になるまで繰り返す
    while (spawnProgress >= 1f)
    {
        spawnProgress -= 1f;
        count++;
    }
    Console.WriteLine(FormattableString.Invariant(
        $"{deltaTime:F4} 秒: {count} 体、残り {spawnProgress:F2}"));
}
