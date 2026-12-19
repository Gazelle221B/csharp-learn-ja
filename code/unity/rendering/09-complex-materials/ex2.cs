Color board = new Color(0.1f, 0.5f, 0.2f);
Color blue = new Color(0.2f, 0.7f, 1.5f);
Color white = new Color(1, 1, 1), black = new Color(0, 0, 0);

Show("発光なし", new Surface(board, null, black), 1);
Show("部品", new Surface(board, white, blue), 1);
Show("部品 光なし", new Surface(board, white, blue), 0);
Show("板 画像が黒", new Surface(board, black, blue), 0.5f);
Show("画像なしで光る", new Surface(board, null, blue), 0.5f);
Color crack = new Color(1, 0.6f, 0.2f);
Show("溶岩", new Surface(black, crack, new Color(3, 1.2f, 0.5f)), 1);
Show("強い光", new Surface(board, white, blue), 3);

// _METALLIC_MAP、なめらかさの読み元、_EMISSION_MAP
Keywords[] used =
{
    new Keywords(true, "Uniform", true), new Keywords(false, "Uniform", false),
    new Keywords(true, "Metallic", true), new Keywords(true, "Uniform", true),
    new Keywords(false, "Albedo", false), new Keywords(false, "Uniform", false),
    new Keywords(true, "Uniform", false)
};
Console.WriteLine("[シェーダーの形]");
Console.WriteLine($"使う形 {Variants.CountUsed(used)}");
Console.WriteLine($"前の2枚 {Variants.CountUsed(used[..2])}");
Console.WriteLine($"全部 {Variants.CountAll(2, 3, 2)}");
Console.WriteLine($"行を足す {Variants.CountAll(2, 3, 2, 4)}");
Console.WriteLine($"行なし {Variants.CountAll()}");

static void Show(string name, Surface surface, float intensity)
{
    Color color = surface.Shade(intensity);
    Console.WriteLine($"[{name}]");
    Console.WriteLine($"計算 {color}");
    Console.WriteLine($"画面 {Surface.ToScreen(color)}");
}

// Lit は、強さ 1 の光で照らした色。EmissionMap が null なら画像なし
record Surface(Color Lit, Color? EmissionMap, Color EmissionColor)
{
    Color GetEmission()
    {
        if (EmissionMap == null) return EmissionColor;
        return EmissionMap.Value * EmissionColor;
    }

    public Color Shade(float intensity)
    {
        return Lit * new Color(intensity, intensity, intensity) + GetEmission();
    }

    public static Color ToScreen(Color color)
    {
        return new Color(Math.Min(color.R, 1), Math.Min(color.G, 1),
            Math.Min(color.B, 1));
    }
}

// 中身が全部同じなら、等しいとみなされる
record Keywords(bool MetallicMap, string SmoothnessSource, bool EmissionMap);

static class Variants
{
    // shader_feature で作られる形の数
    public static int CountUsed(Keywords[] materials)
    {
        return materials.Distinct().Count();
    }

    // multi_compile で作られる形の数。lines は、1 行ごとの選び方の数
    public static int CountAll(params int[] lines)
    {
        int count = 1;
        foreach (int choices in lines) count *= choices;
        return count;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Color(float R, float G, float B)
{
    public static Color operator +(Color a, Color b) =>
        new Color(a.R + b.R, a.G + b.G, a.B + b.B);
    public static Color operator *(Color a, Color b) =>
        new Color(a.R * b.R, a.G * b.G, a.B * b.B);

    public override string ToString() =>
        FormattableString.Invariant($"{R:F2},{G:F2},{B:F2}");
}
