Bloom scattering = new Bloom(BloomMode.Scattering, 0.8f, 0.7f);
Bloom additive = new Bloom(BloomMode.Additive, 0.8f, 0.7f);

Console.WriteLine("[段を混ぜる]");
ShowLevels("本文の2段", 0.8f, 0.2f);
ShowLevels("課題3の2段", 0.4f, 0.2f);
ShowLevels("3段", 0.9f, 0.3f, 0.6f);
ShowLevels("4段", 1, 0.2f, 0.8f, 0.4f);
ShowLevels("1段", 0.5f);
Console.WriteLine("[Scatterの端]");
foreach (float scatter in new[] { 0, 0.5f, 1 })
{
    Bloom bloom = scattering with { Scatter = scatter };
    Print($"{scatter:F1} {bloom.CombineLevels([0.8f, 0.2f]):F3}");
}

Console.WriteLine("[元画像と合わせる]");
ShowFinish("明るい看板", 2, 0.5f);
ShowFinish("看板の横の壁", 0.2f, 0.5f);
ShowFinish("暗い床", 0.2f, 0);
Console.WriteLine("[Intensityの端]");
ShowFinish("強さ2", 2, 0.5f, 2);
ShowFinish("強さ0", 2, 0.5f, 0);
ShowFinish("負の強さ", 2, 0.5f, -0.5f);

Console.WriteLine("[Reinhard]");
foreach (float value in new[] { -1, 0, 0.5f, 1, 4, 60, 200 })
    Print($"{value:F1} {ToneMapping.Reinhard(value):F3}");

Console.WriteLine("[画面に出る明るさ]");
Print($"散乱 {scattering.Develop(6, [1.2f, 0.4f, 0.8f]):F3}");
Print($"加算 {additive.Develop(6, [1.2f, 0.4f, 0.8f]):F3}");
Print($"暗い壁 {scattering.Develop(0.2f, [1.2f, 0.4f, 0.8f]):F3}");

void ShowLevels(string name, params float[] levels)
{
    float scattered = scattering.CombineLevels(levels);
    Console.WriteLine(name);
    Print($" 散乱{scattered:F3} 加算{additive.CombineLevels(levels):F3}");
}

void ShowFinish(string name, float source, float light,
    float intensity = 0.8f)
{
    Bloom a = scattering with { Intensity = intensity };
    Bloom b = additive with { Intensity = intensity };
    float scattered = a.Finish(source, light);
    Console.WriteLine(name);
    Print($" 散乱{scattered:F3} 加算{b.Finish(source, light):F3}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

enum BloomMode { Additive, Scattering }

// 一つの画素を、白黒の明るさで追う
record Bloom(BloomMode Mode, float Intensity, float Scatter)
{
    const float Threshold = 0.6f; // Knee が 0 のときの、Linear の境目

    // にじみの元として、取り出す光
    static float Extract(float source) => MathF.Max(source - Threshold, 0);

    // from から to へ、t の割合だけ進む
    static float Lerp(float from, float to, float t) => from + (to - from) * t;

    // levels は、大きい段から順に並ぶ
    public float CombineLevels(float[] levels)
    {
        float scatter = Math.Clamp(Scatter, 0.05f, 0.95f);
        float light = levels[^1];
        for (int i = levels.Length - 2; i >= 0; i--)
        {
            light = Mode == BloomMode.Scattering
                ? Lerp(levels[i], light, scatter)
                : levels[i] + light;
        }
        return light;
    }

    public float Finish(float source, float light)
    {
        if (Mode == BloomMode.Additive) return source + light * Intensity;
        float low = light + source - Extract(source);
        return Lerp(source, low, Math.Clamp(Intensity, 0, 0.95f));
    }

    // 段を戻し、元画像と合わせ、画面の範囲へ収める
    public float Develop(float source, float[] levels)
    {
        float light = CombineLevels(levels);
        return ToneMapping.Reinhard(Finish(source, light));
    }
}

static class ToneMapping
{
    public static float Reinhard(float value)
    {
        float limited = Math.Clamp(value, 0, 60);
        return limited / (limited + 1);
    }
}
