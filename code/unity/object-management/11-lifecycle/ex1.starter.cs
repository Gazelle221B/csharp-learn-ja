Console.WriteLine("2 秒で大きさ 1 に育つ");
foreach (float age in new[] { 0f, 0.5f, 1f, 1.5f, 2f, 2.5f })
    Show(age, 2f, 1f);

Console.WriteLine("1 秒で大きさ 0.5 に育つ");
foreach (float age in new[] { 0.25f, 0.5f, 0.75f, 1f })
    Show(age, 1f, 0.5f);

Console.WriteLine("2 秒で大きさ 1.5 に育つ");
foreach (float age in new[] { 0.5f, 1f, 1.5f, 2f })
    Show(age, 2f, 1.5f);

Console.WriteLine("育つ時間なし");
Show(0f, 0f, 1.5f);

static void Show(float age, float duration, float originalScale)
{
    float scale = GetScale(age, duration, originalScale);
    Console.WriteLine(FormattableString.Invariant(
        $"{age:F2} 秒: {NormalizeZero(scale):F3}"));
}

static float GetScale(float age, float duration, float originalScale)
{
    // 育ち終えた形は、ちょうど元の大きさにそろえる
    if (age >= duration) return originalScale;

    // 育つ時間のどこまで進んだかを、0 から 1 の数で表す
    float s = age / duration;

    // TODO: 進み具合 s を、始めと終わりがゆっくりになる倍率へ直す。
    //       その倍率を、元の大きさに掛けて返す
    return 0f;
}

// 0 に負の符号が付いても、同じ 0 として表示する
static float NormalizeZero(float value) => value == 0f ? 0f : value;
