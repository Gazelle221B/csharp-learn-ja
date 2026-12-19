Show("Cutout 0.5", new CutoutShader(true, false, 1, 0.5f));
Show("Tint 0.5", new CutoutShader(true, false, 0.5f, 0.25f));
Show("A はなめらかさ", new CutoutShader(true, true, 0.6f, 0.5f));
Show("A はなめらかさ 2", new CutoutShader(true, true, 0.4f, 0.5f));
Show("Opaque", new CutoutShader(false, false, 1, 0.5f));

static void Show(string name, CutoutShader shader)
{
    Console.WriteLine($"[{name}]");
    foreach (float a in new[] { 0, 0.3f, 0.5f, 0.8f })
    {
        float color = shader.DrawColor(a, 0.1f);
        float shadow = shader.DrawShadow(a, 99);
        float depth = shader.DrawDepth(a, 99);
        Print($"{a:F1} {shader.GetAlpha(a):F2} {color:F1} {shadow} {depth}");
    }
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// cutout は _RENDERING_CUTOUT、smoothnessFromAlbedo は _SMOOTHNESS_ALBEDO
class CutoutShader(bool cutout, bool smoothnessFromAlbedo, float tintAlpha,
    float cutoff)
{
    // textureAlpha は、色の画像の A
    public float GetAlpha(float textureAlpha)
    {
        float alpha = tintAlpha;
        if (!smoothnessFromAlbedo) alpha *= textureAlpha;
        return alpha;
    }

    bool IsDiscarded(float textureAlpha)
    {
        return cutout && GetAlpha(textureAlpha) - cutoff < 0;
    }

    // previous は、その画素に前からあった値
    public float DrawColor(float textureAlpha, float previous)
    {
        return IsDiscarded(textureAlpha) ? previous : 0.9f;
    }

    public float DrawShadow(float textureAlpha, float previous)
    {
        return IsDiscarded(textureAlpha) ? previous : 2;
    }

    public float DrawDepth(float textureAlpha, float previous)
    {
        return IsDiscarded(textureAlpha) ? previous : 5;
    }
}
