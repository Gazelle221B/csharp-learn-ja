Vector2[] birds =
    { new Vector2(1.8f, 3), new Vector2(2.3f, 1.5f), new Vector2(2.4f, 2) };
Vector2[] boxTop = { new Vector2(2.4f, 1), new Vector2(2.9f, 1) };
Vector2[] floor =
{
    new Vector2(0.3f, 0), new Vector2(1.05f, 0), new Vector2(1.8f, 0),
    new Vector2(2.55f, 0), new Vector2(3.3f, 0), new Vector2(4.05f, 0)
};

Show("真上からの光", new ShadowMap(new Vector2(0, 1), new Vector2(1, 0)));
Show("右上からの光",
    new ShadowMap(new Vector2(0.6f, 0.8f), new Vector2(0.8f, -0.6f)));

void Show(string name, ShadowMap map)
{
    Console.WriteLine($"[{name}]");
    foreach (Vector2 point in birds.Concat(boxTop).Concat(floor))
        map.Write(point);
    Console.WriteLine(map.Describe(0, 4));
    Console.WriteLine(map.Describe(4, 8));
    foreach (Vector2 point in boxTop) ShowPoint("箱", map, point);
    foreach (Vector2 point in floor) ShowPoint("床", map, point);
    ShowPoint("外", map, new Vector2(-1, 0));
}

static void ShowPoint(string name, ShadowMap map, Vector2 point)
{
    var (_, depth) = map.ToShadowCoord(point);
    float attenuation = map.GetAttenuation(point);
    float light = ShadowMap.ApplyStrength(attenuation, 0.7f);
    Print($"{name} {point.X} {depth:F2} {attenuation:F1} {light:F1}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

class ShadowMap(Vector2 toLight, Vector2 right)
{
    const float TexelSize = 0.5f;
    // 何も書かれていない画素は、限りなく遠い
    readonly float[] depths =
        Enumerable.Repeat(float.PositiveInfinity, 8).ToArray();

    // 影の画像の上の番号と、光からの深さ
    public (int texel, float depth) ToShadowCoord(Vector2 point)
    {
        int texel = (int)MathF.Floor(Vector2.Dot(point, right) / TexelSize);
        return (texel, 10 - Vector2.Dot(point, toLight));
    }

    bool IsInside(int texel) => texel >= 0 && texel < depths.Length;

    // ShadowCaster パスの仕事
    public void Write(Vector2 point)
    {
        var (texel, depth) = ToShadowCoord(point);
        if (IsInside(texel)) depths[texel] = Math.Min(depths[texel], depth);
    }

    // 光が当たれば 1、影なら 0
    public float GetAttenuation(Vector2 point)
    {
        var (texel, depth) = ToShadowCoord(point);
        if (!IsInside(texel)) return 1;
        return depth <= depths[texel] ? 1 : 0;
    }

    public static float ApplyStrength(float attenuation, float strength)
    {
        return 1 + (attenuation - 1) * strength;
    }

    public string Describe(int start, int end)
    {
        string line = "";
        for (int i = start; i < end; i++)
            line += float.IsFinite(depths[i])
                ? FormattableString.Invariant($"{depths[i]:F2} ") : "- ";
        return line.TrimEnd();
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector2(float X, float Y)
{
    public static float Dot(Vector2 a, Vector2 b) => a.X * b.X + a.Y * b.Y;
}
