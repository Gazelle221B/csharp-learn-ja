Thing[] things =
{
    new Thing("床", new Vector2(0.5f, 0.8f),
        new Vector4(0.6f, 0.4f, 0.05f, 0.1f), true, 0.8f, 0.9f),
    new Thing("壁", new Vector2(0.2f, 0.7f),
        new Vector4(0.25f, 0.5f, 0.7f, 0), true, 0.5f, 0.9f),
    new Thing("箱", new Vector2(0.9f, 0.4f),
        new Vector4(0.3f, 0.2f, 0.4f, 0.65f), true, 0.6f, 0.9f),
    new Thing("球", new Vector2(0.5f, 0.5f),
        new Vector4(1, 1, 0, 0), false, 0.7f, 0.2f)
};

Console.WriteLine("[ライトマップの場所]");
foreach (Thing thing in things.Where(t => t.HasLightmap))
{
    Vector2 uv = thing.ToLightmap();
    Print($"{thing.Name} u{uv.X:F3} v{uv.Y:F3}");
}

Light baked = new Light(LightMode.Baked, 1);
Light lamp = new Light(LightMode.Realtime, 0.3f);
Light candle = new Light(LightMode.Realtime, 0.15f);
Console.WriteLine("[明るさ]");
foreach (Thing thing in things)
{
    float lit = thing.GetBrightness([baked]);
    float dark = thing.GetBrightness([]);
    float added = thing.GetBrightness([lamp, baked, candle]);
    Print($"{thing.Name} {lit:F3} {dark:F3} {added:F3}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

enum LightMode { Realtime, Baked }

record Light(LightMode Mode, float Intensity);

record Thing(string Name, Vector2 Uv2, Vector4 ST, bool HasLightmap,
    float Albedo, float Probe)
{
    // 焼いたライトマップ。1 行目が、画像のいちばん下
    static readonly float[,] lightmap =
    {
        { 0.1f, 0.3f, 0.25f, 0.45f },
        { 0.6f, 0.65f, 0.5f, 0.15f },
        { 0.35f, 0.7f, 0.55f, 0.75f },
        { 0.05f, 0.85f, 0.95f, 0.4f }
    };

    static float SampleLightmap(Vector2 uv) =>
        lightmap[(int)(uv.Y * 4), (int)(uv.X * 4)];

    public Vector2 ToLightmap()
    {
        return new Vector2(Uv2.X * ST.X + ST.Z, Uv2.Y * ST.Y + ST.W);
    }

    // 光源から直接来ない光
    float GetIndirect()
    {
        return HasLightmap ? SampleLightmap(ToLightmap()) : Probe;
    }

    public float GetBrightness(Light[] lights)
    {
        float light = GetIndirect();
        foreach (Light source in lights)
            if (source.Mode != LightMode.Baked) light += source.Intensity;
        return light * Albedo;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector2(float X, float Y);
record struct Vector4(float X, float Y, float Z, float W);
