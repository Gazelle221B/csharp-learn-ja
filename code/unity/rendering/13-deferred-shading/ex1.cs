Vector3 none = new Vector3(0, 0, 0), sky = new Vector3(0.1f, 0.12f, 0.2f);

Show("木の板", new Surface(new Vector3(0.8f, 0.45f, 0.2f), 0, 1, 0.3f,
    new Vector3(0, 0, -1), sky, none));
Show("傾いた金属", new Surface(new Vector3(0.8f, 0.45f, 0.2f), 1, 0.5f, 0.8f,
    new Vector3(0.5f, 0, -0.8660254f), sky, none));
Show("さびた金属", new Surface(new Vector3(0.33f, 0.21f, 0.1f), 0.3f, 0.7f,
    0.1f, new Vector3(-0.36f, 0.48f, -0.8f), sky, none));
Show("光る板", new Surface(none, 0.5f, 0, 1,
    new Vector3(0, 1, 0), none, new Vector3(0.3f, 2.5f, 0.1f)));

static void Show(string name, Surface surface)
{
    GBuffer g = GBuffer.Pack(surface);
    Console.WriteLine($"[{name}]");
    Console.WriteLine($"G0 {g.Color0}");
    Print($"G1 {g.Reflectivity:F3} {g.Occlusion:F3}");
    Console.WriteLine($"G2 {g.Normal}");
    Print($"G2A {g.Smoothness:F3}");
    Console.WriteLine($"G3 {g.Color3}");
    Print($"金属度 {g.GetMetallic():F3}");
    Console.WriteLine($"法線 {g.GetNormal()}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

record Surface(Vector3 Albedo, float Metallic, float Occlusion,
    float Smoothness, Vector3 Normal, Vector3 Indirect, Vector3 Emission);

record GBuffer(Vector3 Color0, float Reflectivity, float Occlusion,
    Vector3 Normal, float Smoothness, Vector3 Color3)
{
    // 0〜1 を、0 から 255 までの整数で記録したときの値
    static float ToByte(float x)
    {
        return MathF.Round(x * 255) / 255;
    }

    // −1〜1 を、−127 から 127 までの整数で記録したときの値
    static float ToSigned(float x)
    {
        return MathF.Round(x * 127) / 127;
    }

    public static GBuffer Pack(Surface s)
    {
        return new GBuffer(
            s.Albedo.Map(ToByte),
            ToByte(0.04f + 0.96f * s.Metallic),
            ToByte(s.Occlusion),
            s.Normal.Map(ToSigned),
            ToSigned(s.Smoothness),
            s.Indirect + s.Emission);
    }

    public float GetMetallic()
    {
        return Math.Clamp((Reflectivity - 0.04f) / 0.96f, 0, 1);
    }

    public Vector3 GetNormal()
    {
        return Normal.Normalized();
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);

    // 三つの成分に、同じ計算をする
    public Vector3 Map(Func<float, float> convert) =>
        new Vector3(convert(X), convert(Y), convert(Z));

    public Vector3 Normalized()
    {
        float length = MathF.Sqrt(X * X + Y * Y + Z * Z);
        return Map(x => x / length);
    }

    // 0 を足して、負の 0 を 0 にそろえる
    public override string ToString() =>
        FormattableString.Invariant($"{X + 0:F3},{Y + 0:F3},{Z + 0:F3}");
}
