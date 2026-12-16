// 線が水面に当たったか、調べた距離、Submergence Range の順です。
ShowSubmergence("少し沈む", true, 0.625f, 1f);
ShowSubmergence("深く沈む", true, 0.125f, 1f);
ShowSubmergence("大きい球", true, 0.5f, 2f);
ShowSubmergence("球の底が水面", true, 1f, 1f);
ShowSubmergence("水面より上", true, 1.25f, 1f);
// 2 まで調べても、水面が見つからない場合
ShowSubmergence("完全に潜る", false, 2f, 1f);

static void ShowSubmergence(
    string name, bool hitWater, float distance, float submergenceRange)
{
    float submergence = 1f;
    // 始点まで水中に入ると、線は水面に当たらない
    if (hitWater) submergence = 1f - distance / submergenceRange;
    string state = submergence > 0f ? "水の中" : "水の外";
    Console.WriteLine(FormattableString.Invariant(
        $"{name}: {submergence:F3}"));
    Console.WriteLine(state);
}
