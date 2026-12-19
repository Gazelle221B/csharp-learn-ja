Color none = new Color(0, 0, 0);
Thing[] things =
{
    new Thing("ガラス", 1, 3, 3, new Color(0.2f, 0.4f, 0.8f), none, 0.25f,
        false),
    new Thing("床", 0, 2, 9, new Color(0.5f, 0.6f, 0.5f), none),
    new Thing("箱", 1, 1, 5, new Color(0.8f, 0.5f, 0.1f),
        new Color(0, 0.3f, 0.65f)),
    new Thing("煙", 0, 2, 7, new Color(0.8f, 0.72f, 0.4f), none, 0.5f),
    new Thing("奥の壁", 0, 2, 11, new Color(0.9f, 0.2f, 0.3f), none),
    new Thing("古い物", 2, 2, 2, new Color(1, 0, 1), none, 1, false)
};
Light[] lights =
{
    new Light(0, 1, new Color(1, 0.8f, 0.6f)),
    new Light(1, 3, new Color(0.1f, 0.2f, 0.5f))
};

DeferredRenderer renderer = new DeferredRenderer();
renderer.WriteGBuffer(things);
Show("G", renderer);
foreach (Light light in lights) renderer.AddLight(light);
Show("光", renderer);
renderer.DrawTransparent(things);
Show("透", renderer);

Console.WriteLine("[回数と届く光]");
Console.WriteLine($"この場面 {DeferredRenderer.CountDraws(things, 2)}回");
foreach (int count in new[] { 0, 3, 4, 8 })
{
    int forward = DeferredRenderer.CountForwardLights(count, 4);
    int draws = DeferredRenderer.CountDraws(things[1..2], count);
    Console.WriteLine($"光{count}個 F{forward} D{count} {draws}回");
}

static void Show(string title, DeferredRenderer renderer)
{
    Console.WriteLine($"[{title}]");
    for (int x = 0; x < 4; x++)
    {
        string name = title == "G" ? renderer.GetName(x) + " " : "";
        Console.WriteLine($"{x} {name}{renderer.Screen[x]}");
    }
}

// Alpha が 1 なら不透明。From から To までの画素を覆う
record Thing(string Name, int From, int To, float Depth, Color Color,
    Color Emission, float Alpha = 1, bool HasGBufferPass = true);
record Light(int From, int To, Color Color);

class DeferredRenderer
{
    readonly string?[] names = new string?[4];
    readonly Color?[] surfaces = new Color?[4]; // GBuffer0。null なら面がない
    readonly float[] depths =
        Enumerable.Repeat(float.PositiveInfinity, 4).ToArray();
    public Color[] Screen { get; } = new Color[4]; // GBuffer3 と同じ画像

    public string GetName(int x) => names[x] ?? "なし";

    public void WriteGBuffer(Thing[] things)
    {
        foreach (Thing thing in things)
        {
            if (thing.Alpha < 1 || !thing.HasGBufferPass) continue;
            for (int x = thing.From; x <= thing.To; x++)
            {
                if (thing.Depth >= depths[x]) continue;
                depths[x] = thing.Depth;
                names[x] = thing.Name;
                surfaces[x] = thing.Color;
                Screen[x] = thing.Color * 0.2f + thing.Emission;
            }
        }
    }

    public void AddLight(Light light)
    {
        for (int x = light.From; x <= light.To; x++)
            if (surfaces[x] is Color surface)
                Screen[x] += surface * light.Color;
    }

    public void DrawTransparent(Thing[] things)
    {
        foreach (Thing thing in things.Where(t => t.Alpha < 1)
            .OrderByDescending(t => t.Depth))
        {
            for (int x = thing.From; x <= thing.To; x++)
            {
                if (thing.Depth >= depths[x]) continue;
                Screen[x] = thing.Color * thing.Alpha
                    + Screen[x] * (1 - thing.Alpha);
            }
        }
    }

    public static int CountDraws(Thing[] things, int lights)
    {
        return things.Count(t => t.Alpha < 1 || t.HasGBufferPass) + lights;
    }

    // Forward で、一つの物に当たる追加の光の数
    public static int CountForwardLights(int lights, int limit)
    {
        return Math.Min(lights, limit);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Color(float R, float G, float B)
{
    public static Color operator +(Color a, Color b) =>
        new Color(a.R + b.R, a.G + b.G, a.B + b.B);
    public static Color operator *(Color a, Color b) =>
        new Color(a.R * b.R, a.G * b.G, a.B * b.B);
    public static Color operator *(Color a, float scale) =>
        new Color(a.R * scale, a.G * scale, a.B * scale);

    public override string ToString() =>
        FormattableString.Invariant($"{R:F3},{G:F3},{B:F3}");
}
