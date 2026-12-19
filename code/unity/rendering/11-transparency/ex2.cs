Color none = new Color(0, 0, 0), sky = new Color(0.1f, 0.1f, 0.2f);

// 名前、描画モード、カメラからの深さ、拡散の色、映り込みの色、α、金属度
Thing wall = new Thing("壁", RenderingMode.Opaque, 9,
    new Color(0.5f, 0.3f, 0.3f), sky, 0.6f, 0);
Draw("部屋",
    new Thing("ガラス", RenderingMode.Transparent, 2,
        new Color(0.2f, 0.4f, 0.4f), sky, 0.25f, 0),
    new Thing("金属の膜", RenderingMode.Transparent, 3,
        new Color(0.4f, 0.2f, 0.1f), sky, 0.3f, 0.5f),
    new Thing("葉のすき間", RenderingMode.Cutout, 1,
        new Color(0, 0.9f, 0), none, 0.3f, 0),
    new Thing("煙", RenderingMode.Fade, 5,
        new Color(0.7f, 0.7f, 0.6f), sky, 0.4f, 0),
    new Thing("葉", RenderingMode.Cutout, 7,
        new Color(0.1f, 0.6f, 0.2f), none, 0.8f, 0),
    new Thing("奥の煙", RenderingMode.Fade, 8,
        new Color(0.9f, 0, 0), none, 0.5f, 0),
    wall);

Thing red = new Thing("赤", RenderingMode.Fade, 2,
    new Color(1, 0, 0), none, 0.5f, 0);
Thing green = new Thing("緑", RenderingMode.Fade, 4,
    new Color(0, 1, 0), none, 0.5f, 0);
Draw("壁の裏", red with { Depth = 10 }, wall);
Draw("壁と同じ深さ", red with { Depth = 9 }, wall);
Draw("ふつうの順", red, green);
Draw("番号をずらす", red, green with { QueueOffset = 1 });
Draw("Transparent をずらす", red with { Mode = RenderingMode.Transparent },
    green with { Mode = RenderingMode.Transparent, QueueOffset = 1 });

static void Draw(string title, params Thing[] things)
{
    Console.WriteLine($"[{title}]");
    Pixel pixel = new Pixel();
    foreach (Thing thing in Pixel.Sort(things))
    {
        // Cutout の clip。捨てた物は、色も深さも書かない
        if (thing.Mode == RenderingMode.Cutout && thing.Alpha < 0.5f) continue;
        bool drawn = pixel.Draw(thing);
        Console.WriteLine($"{thing.Name} {thing.Queue}");
        Console.WriteLine(drawn ? $" {pixel.Color}" : " 隠れた");
    }
}

enum RenderingMode { Opaque, Cutout, Fade, Transparent }

record Settings(int Queue, bool Source, bool Destination, bool ZWrite);

record Thing(string Name, RenderingMode Mode, float Depth, Color Diffuse,
    Color Reflection, float Alpha, float Metallic, int QueueOffset = 0)
{
    public int Queue => Pixel.GetSettings(Mode).Queue + QueueOffset;
}

class Pixel
{
    public Color Color { get; private set; } = new Color(0, 0, 0);
    float depth = float.PositiveInfinity;

    // Source は面の色に α を掛けるか、Destination は後ろの色を残すか
    public static Settings GetSettings(RenderingMode mode)
    {
        return mode switch
        {
            RenderingMode.Cutout => new Settings(2450, false, false, true),
            RenderingMode.Fade => new Settings(3000, true, true, false),
            RenderingMode.Transparent => new Settings(3000, false, true, false),
            _ => new Settings(2000, false, false, true)
        };
    }

    public static IEnumerable<Thing> Sort(Thing[] things)
    {
        return things.OrderBy(t => t.Queue).ThenByDescending(t => t.Depth);
    }

    // フラグメントシェーダーが返す色と α
    static (Color color, float alpha) GetOutput(Thing thing)
    {
        Color diffuse = thing.Diffuse;
        float alpha = thing.Alpha;
        if (thing.Mode == RenderingMode.Transparent)
        {
            diffuse *= alpha;
            float oneMinusReflectivity = 0.96f * (1 - thing.Metallic);
            alpha = 1 - oneMinusReflectivity + alpha * oneMinusReflectivity;
        }
        return (diffuse + thing.Reflection, alpha);
    }

    // 描いたら true、手前の物に隠れていたら false
    public bool Draw(Thing thing)
    {
        Settings settings = GetSettings(thing.Mode);
        var (color, alpha) = GetOutput(thing);
        if (thing.Depth > depth) return false;
        Color = color * (settings.Source ? alpha : 1)
            + Color * (settings.Destination ? 1 - alpha : 0);
        if (settings.ZWrite) depth = thing.Depth;
        return true;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Color(float R, float G, float B)
{
    public static Color operator +(Color a, Color b) =>
        new Color(a.R + b.R, a.G + b.G, a.B + b.B);
    public static Color operator *(Color a, float scale) =>
        new Color(a.R * scale, a.G * scale, a.B * scale);

    public override string ToString() =>
        FormattableString.Invariant($"{R:F3},{G:F3},{B:F3}");
}
