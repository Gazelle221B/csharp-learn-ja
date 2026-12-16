// 発射した位置と、発射したときの速さです。
float launchX = -1f;
float launchY = 1f;
float speedX = 3f;
float speedY = 4f;
float gravity = 9.81f;

foreach (float time in new[] { 0f, 0.25f, 0.5f, 0.8f })
{
    float x = launchX + speedX * time;
    // 落ちる速さも増えていくので、秒数を二回掛ける
    float y = launchY + speedY * time - gravity * time * time / 2f;
    Console.WriteLine(FormattableString.Invariant(
        $"{time:F2} 秒 X {x:F2} 高さ {y:F2}"));
}
