// R、G、B、A の順
var rivet = (1f, 0.9f, 0.3f, 0.9f);    // 鋲
var tile = (0f, 1f, 0.3f, 0.55f);      // タイル
var groove = (0f, 0.2f, 0.3f, 0.1f);   // 溝の奥

Show("鋲", rivet, 1, true, 1);
Show("タイル", tile, 1, true, 1);
Show("溝", groove, 1, true, 1);
Show("溝 強さ0.5", groove, 0.5f, true, 1);
Show("溝 強さ0", groove, 0, true, 1);
Show("溝 キーワードなし", groove, 1, false, 1);
Show("溝 光源を消す", groove, 1, true, 0);
Show("鋲 強さ0.4", rivet, 0.4f, true, 0.5f);

static void Show(string name, (float, float, float, float) pixel,
    float strength, bool occlusionMap, float lightIntensity)
{
    Surface s = Surface.Read(pixel, strength, occlusionMap);
    var (r, g, b) = s.Shade(lightIntensity);
    Console.WriteLine($"[{name}]");
    Print($"材 {s.Metallic:F2} {s.Occlusion:F2} {s.Smoothness:F2}");
    Print($"色 {r:F3},{g:F3},{b:F3}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

record Surface(float Metallic, float Occlusion, float Smoothness)
{
    public static Surface Read((float r, float g, float b, float a) pixel,
        float strength, bool occlusionMap)
    {
        return new Surface(pixel.r,
            GetOcclusion(pixel.g, strength, occlusionMap), pixel.a);
    }

    static float GetOcclusion(float value, float strength, bool occlusionMap)
    {
        if (!occlusionMap) return 1;
        return 1 + (value - 1) * strength;
    }

    public (float r, float g, float b) Shade(float lightIntensity)
    {
        float Mix(float direct, float ambient, float reflection)
        {
            float indirect = (ambient + reflection) * Occlusion;
            return direct * lightIntensity + indirect;
        }
        return (Mix(0.4f, 0.2f, 0.1f), Mix(0.3f, 0.25f, 0.05f),
            Mix(0.2f, 0.3f, 0.2f));
    }
}
