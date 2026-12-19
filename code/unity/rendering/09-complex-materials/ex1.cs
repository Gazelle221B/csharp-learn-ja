Material material = new Material(0.2f, 0.9f);
// 左から、配線、緑の板、部品。R が金属度、A がなめらかさ
Pixel[] circuit =
    { new Pixel(1, 0.9f), new Pixel(0, 0.4f), new Pixel(0.5f, 0.6f) };

Show("はじめ", material);
material.SetMetallicMap(circuit);
Show("金属度の画像", material);
material.SetSource(SmoothnessSource.Albedo);
Show("読み元 Albedo", material);
material.SetSource(SmoothnessSource.Metallic);
Show("読み元 Metallic", material);
material.SetMetallicMap(null);
Show("画像を外す", material);
material.SetSource(SmoothnessSource.Albedo);
Show("画像なしで Albedo", material);
material.SetSource(SmoothnessSource.Uniform);
Show("読み元 Uniform", material);

Material forgotten = new Material(0.7f, 0.5f) { MetallicMap = circuit };
Show("キーワードなし", forgotten);

static void Show(string title, Material material)
{
    Console.WriteLine($"[{title}]");
    foreach (string keyword in material.Keywords.Order(StringComparer.Ordinal))
        Console.WriteLine(keyword);
    string[] names = { "配線", "板", "部品" };
    for (int i = 0; i < names.Length; i++)
    {
        float metallic = material.GetMetallic(i);
        float smoothness = material.GetSmoothness(i);
        Print($"{names[i]} {metallic:F2} {smoothness:F2}");
    }
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

enum SmoothnessSource { Uniform, Albedo, Metallic }

// 金属度の画像の 1 画素。使わない G と B は省いている
record Pixel(float R, float A);

class Material(float metallic, float smoothness)
{
    // 色の画像の A。画素の順番は、金属度の画像と同じ
    static readonly float[] albedoAlpha = { 0.3f, 0.8f, 0.5f };

    public Pixel[]? MetallicMap { get; set; }
    public HashSet<string> Keywords { get; } = new HashSet<string>();

    void SetKeyword(string name, bool on)
    {
        if (on) Keywords.Add(name);
        else Keywords.Remove(name);
    }

    public void SetMetallicMap(Pixel[]? map)
    {
        MetallicMap = map;
        SetKeyword("_METALLIC_MAP", map != null);
    }

    public void SetSource(SmoothnessSource source)
    {
        SetKeyword("_SMOOTHNESS_ALBEDO", source == SmoothnessSource.Albedo);
        SetKeyword("_SMOOTHNESS_METALLIC", source == SmoothnessSource.Metallic);
    }

    public float GetMetallic(int pixel)
    {
        if (Keywords.Contains("_METALLIC_MAP")) return MetallicMap![pixel].R;
        return metallic;
    }

    public float GetSmoothness(int pixel)
    {
        if (Keywords.Contains("_SMOOTHNESS_ALBEDO"))
            return albedoAlpha[pixel] * smoothness;
        if (Keywords.Contains("_SMOOTHNESS_METALLIC")
            && Keywords.Contains("_METALLIC_MAP"))
            return MetallicMap![pixel].A * smoothness;
        return smoothness;
    }
}
