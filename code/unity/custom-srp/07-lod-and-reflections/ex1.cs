LodGroup lods = new LodGroup([0.6f, 0.3f, 0.1f], 1, 0.2f);

Console.WriteLine("[段]");
foreach (float height in new[]
    { 0.7f, 0.6f, 0.59f, 0.4f, 0.3f, 0.2f, 0.1f, 0.09f })
    ShowLevel(lods, height);
Console.WriteLine("[Bias 2]");
LodGroup doubled = lods with { Bias = 2 };
foreach (float height in new[] { 0.45f, 0.3f, 0.2f, 0.04f })
    ShowLevel(doubled, height);

Console.WriteLine("[消える形の値]");
foreach (float height in new[] { 0.9f, 0.68f, 0.64f, 0.62f, 0.6f })
    ShowFade("段0", lods, height);
foreach (float height in new[] { 0.5f, 0.345f, 0.33f })
    ShowFade("段1", lods, height);
ShowFade("Bias2", doubled, 0.32f);
ShowFade("幅0.5", lods with { FadeWidth = 0.5f }, 0.7f);

Console.WriteLine("[しきい値と描く形]");
float[] thresholds = { 0.1f, 0.25f, 0.5f, 0.7f, 0.95f };
foreach (float fade in new[] { 1, 0.75f, 0.5f, 0.25f, 0.05f, 0 })
{
    string pixels = "";
    foreach (float threshold in thresholds)
    {
        bool old = LodGroup.IsDrawn(fade, threshold);
        bool next = LodGroup.IsDrawn(-fade, threshold);
        pixels += old && next ? "両" : old ? "消" : next ? "現" : "無";
    }
    Print($"値{fade:F2} {pixels}");
}

static void ShowLevel(LodGroup lods, float height)
{
    int level = lods.GetLevel(height);
    string name = level < 0 ? "描かない" : $"段{level}";
    Print($"{height * 100:F0}% {name}");
}

static void ShowFade(string name, LodGroup lods, float height) =>
    Print($"{name} {height * 100:F1}% {lods.GetFade(height):F3}");

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// Heights は、段ごとの下限。画面の高さに占める割合で、大きい順に並ぶ。
// FadeWidth は、段が受け持つ範囲のうち、切り替えに使う割合（0 より大きい）
record LodGroup(float[] Heights, float Bias, float FadeWidth)
{
    // 使う段の番号。どの段の下限よりも小さければ −1
    public int GetLevel(float height)
    {
        for (int i = 0; i < Heights.Length; i++)
            if (height * Bias >= Heights[i]) return i;
        return -1;
    }

    // 今の段の形に渡す値。切り替えの前は 1、段の下限で 0
    public float GetFade(float height)
    {
        int level = GetLevel(height);
        if (level < 0) return 0;
        float lower = Heights[level];
        float upper = level == 0 ? 1 : Heights[level - 1];
        float range = (upper - lower) * FadeWidth;
        return Math.Clamp((height * Bias - lower) / range, 0, 1);
    }

    // fade は unity_LODFade.x。消える形は正、現れる形は負
    public static bool IsDrawn(float fade, float threshold)
    {
        return fade + (fade < 0 ? threshold : -threshold) >= 0;
    }
}
