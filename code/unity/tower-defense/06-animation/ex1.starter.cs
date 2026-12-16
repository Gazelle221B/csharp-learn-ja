// 切り替えにかける秒数と、混ぜる二つの姿の高さです。
float transitionTime = 0.2f;
float previousHeight = 0.25f;
float nextHeight = 0.65f;

foreach (float elapsed in new[] { 0f, 0.05f, 0.1f, 0.2f, 0.35f })
{
    // TODO: 次の動きの割合と、二つの割合で混ぜた高さを求める
    float nextWeight = 0f;
    float previousWeight = 1f - nextWeight;
    float height = 0f;
    Console.WriteLine(FormattableString.Invariant(
        $"{elapsed:F2} 秒 高さ {height:F3}"));
    Console.WriteLine(FormattableString.Invariant(
        $"  前 {previousWeight:F2} 次 {nextWeight:F2}"));
}
