Material board = new Material(0.8f, 0.8f, 0.5f);
Mask sample = new Mask(0.25f, 0.25f, 0.8f, 0.5f);

Console.WriteLine("[本文の地点]");
Show("マスクあり", board, sample, true);
Show("マスクなし", board, sample, false);

Console.WriteLine("[場所を変える]");
Show("金属の筋", board, new Mask(1, 0.9f, 0, 1), true);
Show("塗った板", board, new Mask(0, 0.6f, 1, 0.3f), true);

Console.WriteLine("[材質の設定を変える]");
Show("金属0.4 滑らか0.6", new Material(0.4f, 0.6f, 0.5f), sample, true);

Console.WriteLine("[模様に使う青]");
float on = Surface.GetMask(sample, true).B;
float off = Surface.GetMask(sample, false).B;
Console.WriteLine(FormattableString.Invariant($"マスクあり {on:F3}"));
Console.WriteLine(FormattableString.Invariant($"マスクなし {off:F3}"));

Console.WriteLine("[Occlusionを変える]");
foreach (float occlusion in new[] { 0, 0.2f, 1 })
    Show(FormattableString.Invariant($"設定{occlusion:F2}"),
        board with { Occlusion = occlusion }, sample, true);

Console.WriteLine("[面に当たる光]");
Vector3 none = new Vector3(0, 0, 0);
Vector3 sun = new Vector3(1, 0.8f, 0.6f), room = new Vector3(0.2f, 0.4f, 0.8f);
Console.WriteLine($"直接だけ\n {Surface.AddLight(sun, none, 0.625f)}");
Console.WriteLine($"間接だけ\n {Surface.AddLight(none, room, 0.625f)}");
Console.WriteLine($"両方\n {Surface.AddLight(sun, room, 0.625f)}");
Console.WriteLine($"遮る\n {Surface.AddLight(sun, room, 0)}");

static void Show(string name, Material material, Mask sample, bool useMask)
{
    Mask mask = Surface.GetMask(sample, useMask);
    float metallic = Surface.GetMetallic(material, mask);
    float smoothness = Surface.GetSmoothness(material, mask);
    float occlusion = Surface.GetOcclusion(material, mask);
    Console.WriteLine(name);
    Console.WriteLine(FormattableString.Invariant(
        $" 金{metallic:F3} 滑{smoothness:F3} 通{occlusion:F3}"));
}

record Material(float Metallic, float Smoothness, float Occlusion);
// R は金属らしさ、G は回り込む光、B は細かな模様、A は滑らかさ
record struct Mask(float R, float G, float B, float A);

static class Surface
{
    public static Mask GetMask(Mask sample, bool useMask)
    {
        // TODO: Mask map がオフなら、どの設定も変えない値を返す
        return sample;
    }

    public static float GetMetallic(Material material, Mask mask)
    {
        // TODO: Metallic の設定に、マスクの成分を掛ける
        return material.Metallic;
    }

    public static float GetSmoothness(Material material, Mask mask)
    {
        // TODO: Smoothness の設定に、マスクの成分を掛ける
        return material.Smoothness;
    }

    // 回り込んだ光が通る割合
    public static float GetOcclusion(Material material, Mask mask)
    {
        // TODO: 1 からマスクの成分へ、Occlusion の割合だけ近づける
        return 1;
    }

    public static Vector3 AddLight(Vector3 direct, Vector3 indirect,
        float occlusion)
    {
        // TODO: 間接光だけに通る割合を掛けて、直接光へ足す
        return direct;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.X * scale, a.Y * scale, a.Z * scale);

    public override string ToString() =>
        FormattableString.Invariant($"{X:F3} {Y:F3} {Z:F3}");
}
