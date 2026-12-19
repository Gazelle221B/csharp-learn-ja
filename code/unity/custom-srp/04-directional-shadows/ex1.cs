ShadowSettings settings = new ShadowSettings(40, 0.1f, 0.1f);

Console.WriteLine("[距離で薄める]");
foreach (float distance in new[] { 10, 36, 37, 38, 39, 40, 45 })
    Print($"{distance:F0} {settings.DistanceStrength(distance):F3}");
ShadowSettings half = settings with { MaxDistance = 20, DistanceFade = 0.5f };
Print($"最大20 割合0.5 {half.DistanceStrength(12.5f):F3}");
ShadowSettings sharp = settings with { DistanceFade = 0.0005f };
Print($"割合0.0005 {sharp.DistanceStrength(39.99f):F3}");
ShadowSettings tiny = new ShadowSettings(0.005f, 0.1f, 0.1f);
Print($"最大0.005 {tiny.DistanceStrength(0.0095f):F3}");

Console.WriteLine("[最後の球 半径20]");
foreach (float distance in new[] { 5, 18, 19, 19.5f, 20, 21 })
    Print($"{distance:F1} {settings.CascadeStrength(distance, 20):F3}");
ShadowSettings wide = settings with { CascadeFade = 0.5f };
Print($"割合0.5 {wide.CascadeStrength(15, 20):F3}");
ShadowSettings thin = settings with { CascadeFade = 0.0001f };
Print($"割合0.0001 {thin.CascadeStrength(19.995f, 20):F3}");

Console.WriteLine("[影の比較と強さ]");
foreach (float sample in new[] { 0, 0.5f, 1 })
{
    float full = ShadowSettings.Attenuation(sample, 1);
    float weak = ShadowSettings.Attenuation(sample, 0.75f);
    float none = ShadowSettings.Attenuation(sample, 0);
    Print($"比較{sample:F1} {full:F3} {weak:F3} {none:F3}");
}

Console.WriteLine("[直接光の割合]");
Print($"近く {settings.GetLightRatio(0, 0.75f, 10, 5, 20):F3}");
Print($"距離38 {settings.GetLightRatio(0, 0.75f, 38, 5, 20):F3}");
Print($"球の端 {settings.GetLightRatio(0, 0.75f, 10, 19, 20):F3}");
Print($"両方 {settings.GetLightRatio(0.25f, 0.75f, 38, 19, 20):F3}");

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

record ShadowSettings(float MaxDistance, float DistanceFade,
    float CascadeFade)
{
    // distance は、カメラの前向きに測った距離
    public float DistanceStrength(float distance)
    {
        float max = MathF.Max(MaxDistance, 0.01f);
        float fade = MathF.Max(DistanceFade, 0.001f);
        return Math.Clamp((1 - distance / max) / fade, 0, 1);
    }

    // distance は、最後の球の中心からの距離
    public float CascadeStrength(float distance, float radius)
    {
        float ratio = distance * distance / (radius * radius);
        float inner = 1 - CascadeFade;
        float fade = MathF.Max(1 - inner * inner, 0.001f);
        return Math.Clamp((1 - ratio) / fade, 0, 1);
    }

    // sample は影の比較結果。0 は影の中、1 は影の外
    public static float Attenuation(float sample, float strength)
    {
        return 1 + (sample - 1) * strength;
    }

    public float GetLightRatio(float sample, float lightStrength,
        float cameraDistance, float sphereDistance, float radius)
    {
        float strength = lightStrength * DistanceStrength(cameraDistance)
            * CascadeStrength(sphereDistance, radius);
        return Attenuation(sample, strength);
    }
}
