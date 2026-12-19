Console.WriteLine("[UV]");
Vector4 st = new Vector4(2, 4, 0.5f, -0.25f);
ShowUV("そのまま", new Vector2(0.25f, 0.75f), new Vector4(1, 1, 0, 0));
ShowUV("左下", new Vector2(0, 0), st);
ShowUV("途中", new Vector2(0.25f, 0.75f), st);
ShowUV("右上", new Vector2(1, 1), st);

Console.WriteLine("[画像×材質の色]");
Color leaf = new Color(0.5f, 0.8f, 0.4f, 0.5f);
Color tint = new Color(0.4f, 0.5f, 0.75f, 0.6f);
Console.WriteLine(Surface.GetColor(new Color(1, 1, 1, 1), tint));
Console.WriteLine(Surface.GetColor(leaf, tint));

Console.WriteLine("[しきい値0.5]");
foreach (float alpha in new[] { 0, 0.3f, 0.5f, 0.8f }) ShowClip(alpha, 0.5f);
Console.WriteLine("[しきい値を変える]");
ShowClip(0, 0);
ShowClip(0.3f, 0.25f);
ShowClip(0.8f, 1);

Console.WriteLine("[半透明]");
Color floor = new Color(0.1f, 0.4f, 0.8f, 1);
foreach (float alpha in new[] { 0, 0.25f, 0.75f, 1 })
{
    Color glass = new Color(0.9f, 0.6f, 0.2f, alpha);
    Color result = Surface.Blend(glass, floor);
    Print($"α{alpha:F2} {result.R:F3} {result.G:F3} {result.B:F3}");
}

static void ShowUV(string name, Vector2 uv, Vector4 st)
{
    Vector2 result = Surface.TransformUV(uv, st);
    Print($"{name} {result.X:F3},{result.Y:F3}");
}

static void ShowClip(float alpha, float cutoff)
{
    string result = Surface.IsKept(alpha, cutoff) ? "残す" : "捨てる";
    Print($"α{alpha:F2} 値{cutoff:F2} {result}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class Surface
{
    // st は _BaseMap_ST。X と Y が拡大、Z と W が移動
    public static Vector2 TransformUV(Vector2 uv, Vector4 st)
    {
        // TODO: 拡大を掛けてから、移動を足す
        return uv;
    }

    public static Color GetColor(Color map, Color baseColor)
    {
        // TODO: 画像の色と材質の色を、アルファも含めて成分ごとに掛ける
        return baseColor;
    }

    // clip(alpha - cutoff) で、画素が残るか
    public static bool IsKept(float alpha, float cutoff)
    {
        // TODO: 引き算の結果が負のときだけ捨てる
        return true;
    }

    // Blend SrcAlpha OneMinusSrcAlpha。画面のアルファは 1 のままにする
    public static Color Blend(Color source, Color screen)
    {
        // TODO: 新しい色をアルファ倍、元の色を 1 − アルファ 倍して足す
        return source;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector2(float X, float Y);
record struct Vector4(float X, float Y, float Z, float W);
record struct Color(float R, float G, float B, float A)
{
    public override string ToString() =>
        FormattableString.Invariant($"{R:F3} {G:F3} {B:F3} {A:F3}");
}
