Vector3 albedo = new Vector3(0.6f, 0.4f, 0.2f);
Vector3 main = new Vector3(0.36f, -0.48f, 0.8f);
Vector3 stripes = new Vector3(0.8f, 0.7f, 0.1f);
Vector3 grain = new Vector3(-0.6f, 0.64f, 0.48f);

foreach (float mask in new[] { 0, 0.3f, 1 })
{
    Console.WriteLine(FormattableString.Invariant($"[マスク {mask}]"));
    Vector3 masked = Detail.MaskNormal(grain, mask);
    Console.WriteLine($"色 {Detail.ApplyAlbedo(albedo, stripes, mask)}");
    Console.WriteLine($"細 {masked}");
    Console.WriteLine($"重 {Detail.BlendNormals(main, masked)}");
}

Material tile = new Material("タイル", "_OcclusionMap", "_NormalMap");
Material cloth = new Material("布", "_DetailMask");
Material plain = new Material("無地");
Material stone = new Material("石", "_OcclusionMap", "_DetailMask");
cloth.Keywords.UnionWith(new[] { "_OCCLUSION_MAP", "_NORMAL_MAP" });
plain.Keywords.Add("_DETAIL_MASK");

Material[] selected = { tile, cloth, plain };
Detail.Sync(selected, "_OcclusionMap", "_OCCLUSION_MAP");
Detail.Sync(selected, "_DetailMask", "_DETAIL_MASK");
Detail.Sync(selected, "_NormalMap", "_NORMAL_MAP");
foreach (Material material in new[] { tile, cloth, plain, stone })
{
    Console.WriteLine($"[{material.Name}]");
    foreach (string keyword in material.Keywords.Order(StringComparer.Ordinal))
        Console.WriteLine(keyword);
    if (material.Keywords.Count == 0) Console.WriteLine("なし");
}

static class Detail
{
    public static Vector3 ApplyAlbedo(Vector3 albedo, Vector3 detail,
        float mask)
    {
        float Mix(float a, float d)
        {
            float detailed = a * d * 2;
            return a + (detailed - a) * mask;
        }
        return new Vector3(Mix(albedo.X, detail.X), Mix(albedo.Y, detail.Y),
            Mix(albedo.Z, detail.Z));
    }

    public static Vector3 MaskNormal(Vector3 n, float mask)
    {
        return new Vector3(n.X * mask, n.Y * mask, 1 + (n.Z - 1) * mask);
    }

    public static Vector3 BlendNormals(Vector3 a, Vector3 b)
    {
        return new Vector3(a.X + b.X, a.Y + b.Y, a.Z * b.Z).Normalized();
    }

    // image の有無に合わせて、targets の keyword を切り替える
    public static void Sync(Material[] targets, string image, string keyword)
    {
        foreach (Material material in targets)
        {
            if (material.Textures.Contains(image))
                material.Keywords.Add(keyword);
            else material.Keywords.Remove(keyword);
        }
    }
}

// textures は、画像が入っているプロパティの名前
class Material(string name, params string[] textures)
{
    public string Name => name;
    public string[] Textures => textures;
    public HashSet<string> Keywords { get; } = new HashSet<string>();
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public Vector3 Normalized()
    {
        float length = MathF.Sqrt(X * X + Y * Y + Z * Z);
        return new Vector3(X / length, Y / length, Z / length);
    }

    // 0 を足して、負の 0 を 0 にそろえる
    public override string ToString() =>
        FormattableString.Invariant($"{X + 0:F3},{Y + 0:F3},{Z + 0:F3}");
}
