// 球の速さ、描画の 1 回分の秒数、球の半径の順です。
ShowAngle("基準の球", 2f, 0.25f, 0.5f);
ShowAngle("半径が 2 倍の球", 2f, 0.25f, 1f);
ShowAngle("速さが 2 倍の球", 4f, 0.25f, 0.5f);
ShowAngle("時間が半分の球", 2f, 0.125f, 0.5f);

static void ShowAngle(
    string name, float speed, float deltaTime, float ballRadius)
{
    float distance = speed * deltaTime;
    // 距離 ÷ 半径はラジアンなので、度に直す
    float angle = distance / ballRadius * (180f / MathF.PI);
    Console.WriteLine(name);
    Console.WriteLine(FormattableString.Invariant(
        $"距離 {distance:F2}、{angle:F2} 度"));
}
