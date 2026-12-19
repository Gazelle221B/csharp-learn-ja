Color gold = new Color(0.9f, 0.6f, 0.2f);
Color black = new Color(0, 0, 0);
Color green = new Color(0.1f, 2, 0.1f);
Material[] materials =
{
    new Material("赤い壁", new Color(0.77f, 0.1f, 0.08f),
        new Color(0.04f, 0.04f, 0.04f), 1, black, GI.Baked),
    new Material("粗い金", black, gold, 0.64f, black, GI.None),
    new Material("滑らかな金", black, gold, 0.04f, green, GI.Realtime),
    new Material("緑の光", black, black, 0.25f, green, GI.Baked),
    new Material("焼かない光", black, black, 0.25f, green, GI.None)
};
Console.WriteLine("[Meta]");
foreach (Material material in materials)
{
    Console.WriteLine(material.Name);
    Console.WriteLine($"  色 {material.GetMetaAlbedo()}");
    Console.WriteLine($"  光 {material.GetMetaEmission()}");
}

Console.WriteLine("[向き]");
Vector4 direction = new Vector4(0.8f, 0.9f, 0.4f, 0.9f);
ShowNormal("平ら", 0.8f, direction, new Vector3(0, 1, 0));
ShowNormal("光の方", 0.8f, direction, new Vector3(0.6f, 0.8f, 0));
ShowNormal("反対", 0.8f, direction, new Vector3(-0.6f, 0.8f, 0));
ShowNormal("奥の方", 0.8f, direction, new Vector3(0, 0.8f, 0.6f));
ShowNormal("暗い所", 0.00004f, new Vector4(0.5f, 0.5f, 0.5f, 0),
    new Vector3(0, 1, 0));
ShowNormal("Wが小さい", 0.00004f, new Vector4(0.5f, 0.5f, 0.5f, 0.00005f),
    new Vector3(0, 1, 0));

Console.WriteLine("[プローブ]");
Probe shade = new Probe(1, 0.04f), sunny = new Probe(5, 0.72f);
foreach (float x in new[] { 0, 1, 2, 4, 5, 7 })
    Print($"位置{x:F0} {Baked.BlendProbes(shade, sunny, x):F3}");

static void ShowNormal(string name, float light, Vector4 direction,
    Vector3 normal)
{
    float result = Baked.SampleDirectional(light, direction, normal);
    Print($"{name} {result:F3}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// マテリアルの Global Illumination
enum GI { None, Realtime, Baked }

record Material(string Name, Color Diffuse, Color Specular, float Roughness,
    Color Emission, GI GI)
{
    public Color GetMetaAlbedo()
    {
        return Diffuse + Specular * (Roughness * 0.5f);
    }

    public Color GetMetaEmission()
    {
        return GI == GI.Baked ? Emission : new Color(0, 0, 0);
    }
}

record Probe(float Position, float Light);

static class Baked
{
    public static float SampleDirectional(float light, Vector4 direction,
        Vector3 normal)
    {
        Vector3 half = new Vector3(direction.X - 0.5f, direction.Y - 0.5f,
            direction.Z - 0.5f);
        float facing = Vector3.Dot(normal, half) + 0.5f;
        return light * facing / MathF.Max(direction.W, 0.0001f);
    }

    public static float BlendProbes(Probe left, Probe right, float position)
    {
        float gap = right.Position - left.Position;
        float t = Math.Clamp((position - left.Position) / gap, 0, 1);
        return left.Light * (1 - t) + right.Light * t;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static float Dot(Vector3 a, Vector3 b) =>
        a.X * b.X + a.Y * b.Y + a.Z * b.Z;
}

record struct Vector4(float X, float Y, float Z, float W);

record struct Color(float R, float G, float B)
{
    public static Color operator +(Color a, Color b) =>
        new Color(a.R + b.R, a.G + b.G, a.B + b.B);
    public static Color operator *(Color a, float scale) =>
        new Color(a.R * scale, a.G * scale, a.B * scale);

    public override string ToString() =>
        FormattableString.Invariant($"{R:F3},{G:F3},{B:F3}");
}
