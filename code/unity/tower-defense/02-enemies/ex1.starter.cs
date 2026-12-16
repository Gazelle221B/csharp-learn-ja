// 一秒に 4 体の速さです。
float spawnSpeed = 4f;
float spawnProgress = 0f;

foreach (float deltaTime in new[] { 0.3125f, 0.1875f, 0.125f, 0.6875f })
{
    int count = 0;
    // TODO: 進み具合を増やし、1 たまるごとに一体出す
    Console.WriteLine(FormattableString.Invariant(
        $"{deltaTime:F4} 秒: {count} 体、残り {spawnProgress:F2}"));
}
