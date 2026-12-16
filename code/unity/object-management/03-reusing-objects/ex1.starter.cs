// 一秒に 4 個の速さで回収します。
float destructionSpeed = 4f;
float destructionProgress = 0f;
int shapeCount = 8;

foreach (float deltaTime in new[]
{
    0.125f, 0.3125f, 0.0625f, 0.625f, 1.125f, 0.0625f,
})
{
    // TODO: この行の下で、回収の進み具合を今回の更新の分だけ増やす

    // TODO: 何個分もたまったときに、一個で終わらないように直す
    if (destructionProgress >= 1f)
    {
        destructionProgress -= 1f;
        DestroyShape();
    }
    Console.WriteLine(FormattableString.Invariant(
        $"{deltaTime:F4} 秒: {shapeCount} 個、端数 {destructionProgress:F2}"));
}

void DestroyShape()
{
    // もう形がなければ、何もせずに戻る
    if (shapeCount == 0) return;
    shapeCount--;
}
