Console.WriteLine("[本文の例]");
Show("半分の距離", 0.25f, 0.75f, 0.5f, 0.8f);

Console.WriteLine("[距離を変える]");
foreach (float weight in new[] { 1, 0.75f, 0.25f, 0 })
    Show(FormattableString.Invariant($"重み{weight:F2}"),
        0.4f, 0.1f, weight, 1);

Console.WriteLine("[影を落とす物]");
Show("屋根だけ", 0, 1, 1, 0.8f);
Show("動く球だけ", 1, 0, 1, 0.8f);
Show("離れた動く球", 1, 0, 0.75f, 0.6f);
Show("球が屋根より濃い", 0.8f, 0.2f, 0.5f, 1);
Show("影の外", 1, 1, 0.5f, 0.8f);

Console.WriteLine("[光源の影の強さ]");
Show("強さ1", 0.3f, 0.7f, 0.5f, 1);
Show("強さ0.5", 0.3f, 0.7f, 0.5f, 0.5f);
Show("強さ0", 0.3f, 0.7f, 0.5f, 0);

static void Show(string name, float baked, float realtime, float weight,
    float strength)
{
    float distance = ShadowMixer.MixDistance(baked, realtime, weight, strength);
    float always = ShadowMixer.MixShadowmask(baked, realtime, weight, strength);
    float none = ShadowMixer.MixRealtime(realtime, weight, strength);
    Console.WriteLine(name);
    Console.WriteLine(FormattableString.Invariant(
        $" D{distance:F3} S{always:F3} R{none:F3}"));
}

// baked は保存した値、realtime はその場の値。0 は影の中、1 は影の外。
// weight は、その場の影を使う割合。遠いほど 0 に近づく
static class ShadowMixer
{
    // from から to へ、t の割合だけ進む
    static float Lerp(float from, float to, float t) => from + (to - from) * t;

    // Distance Shadowmask
    public static float MixDistance(float baked, float realtime, float weight,
        float strength)
    {
        float shadow = Lerp(baked, realtime, weight);
        return Lerp(1, shadow, strength);
    }

    // Shadowmask
    public static float MixShadowmask(float baked, float realtime,
        float weight, float strength)
    {
        float faded = Lerp(1, realtime, weight);
        return Lerp(1, MathF.Min(baked, faded), strength);
    }

    // 保存した影を使わないとき
    public static float MixRealtime(float realtime, float weight,
        float strength)
    {
        return Lerp(1, realtime, weight * strength);
    }
}
