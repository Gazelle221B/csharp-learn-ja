// 一秒に 4 個の速さで回収します。
float destructionSpeed = 4f;
float destructionProgress = 0f;
int shapeCount = 8;

foreach (float deltaTime in new[]
{
    0.125f, 0.3125f, 0.0625f, 0.625f, 1.125f, 0.0625f,
})
{
    destructionProgress += destructionSpeed * deltaTime;
    // 長い更新では何個分もたまるので、1 未満になるまで繰り返す
    while (destructionProgress >= 1f)
    {
        destructionProgress -= 1f;
        DestroyShape();
    }
    float rest = NormalizeZero(destructionProgress);
    Console.WriteLine(FormattableString.Invariant(
        $"{deltaTime:F4} 秒: {shapeCount} 個、端数 {rest:F2}"));
}

void DestroyShape()
{
    // もう形がなければ、何もせずに戻る
    if (shapeCount == 0) return;
    shapeCount--;
}

// 0 に負の符号が付いても、同じ 0 として表示する
static float NormalizeZero(float value) => value == 0f ? 0f : value;
