Vector3 up = new Vector3(0, 1, 0), down = new Vector3(0, -1, 0);
Color all = new Color(0.9f, 0.85f, 0.8f); // 主光源の光まで焼いた値
Color bounce = new Color(0.2f, 0.25f, 0.35f); // 跳ね返った光だけ

Console.WriteLine("[引く]");
ShowSubtract("日なた", all, up, 1);
ShowSubtract("影の端", all, up, 0.5f);
ShowSubtract("影の中", all, up, 0);
ShowSubtract("暗い所", new Color(0.3f, 0.5f, 0.28f), up, 0);
ShowSubtract("裏の面", all, down, 0);
ShowSubtract("横の面", all, new Vector3(-0.6f, 0, 0.8f), 0);

ShowColors("色 Subtractive", true, all);
ShowColors("色 Baked Indirect", false, bounce);

void ShowSubtract(string name, Color baked, Vector3 normal, float shadow) =>
    Console.WriteLine($"{name} {Mixed.Subtract(baked, normal, shadow)}");

void ShowColors(string title, bool subtractive, Color floor)
{
    Console.WriteLine($"[{title}]");
    Show("床 日", Mixed.GetColor(subtractive, true, floor, up, 1));
    Show("床 影", Mixed.GetColor(subtractive, true, floor, up, 0));
    Show("球 日", Mixed.GetColor(subtractive, false, bounce, up, 1));
    Show("球 影", Mixed.GetColor(subtractive, false, bounce, up, 0.25f));
    Show("球 裏", Mixed.GetColor(subtractive, false, bounce, down, 1));
}

static void Show(string name, Color color) =>
    Console.WriteLine($"{name} {color}");

static class Mixed
{
    static readonly Vector3 lightDirection = new Vector3(-0.48f, 0.8f, 0.36f);
    static readonly Color lightColor = new Color(0.8f, 0.7f, 0.65f);
    static readonly Color shadowColor = new Color(0.6f, 0.3f, 0.3f);
    const float albedo = 0.75f * 0.96f;

    // 影がないときに、主光源から面に届く光
    static Color GetDirect(Vector3 normal)
    {
        float facing = Vector3.Dot(normal, lightDirection);
        return lightColor * MathF.Max(facing, 0);
    }

    // 焼いた光から、動く物の影の分を引く
    public static Color Subtract(Color baked, Vector3 normal, float shadow)
    {
        Color blocked = GetDirect(normal) * (1 - shadow);
        Color subtracted = Color.Max(baked - blocked, shadowColor);
        return Color.Min(baked, subtracted);
    }

    // baked は、ライトマップかプローブから読んだ光
    public static Color GetColor(bool subtractive, bool hasLightmap,
        Color baked, Vector3 normal, float shadow)
    {
        if (subtractive && hasLightmap)
            return Subtract(baked, normal, shadow) * albedo;
        return (baked + GetDirect(normal) * shadow) * albedo;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static float Dot(Vector3 a, Vector3 b) =>
        a.X * b.X + a.Y * b.Y + a.Z * b.Z;
}

record struct Color(float R, float G, float B)
{
    public static Color operator +(Color a, Color b) =>
        new Color(a.R + b.R, a.G + b.G, a.B + b.B);
    public static Color operator -(Color a, Color b) =>
        new Color(a.R - b.R, a.G - b.G, a.B - b.B);
    public static Color operator *(Color a, float scale) =>
        new Color(a.R * scale, a.G * scale, a.B * scale);

    // 成分ごとに、大きい方と小さい方を取る
    public static Color Max(Color a, Color b) =>
        new Color(MathF.Max(a.R, b.R), MathF.Max(a.G, b.G),
            MathF.Max(a.B, b.B));
    public static Color Min(Color a, Color b) =>
        new Color(MathF.Min(a.R, b.R), MathF.Min(a.G, b.G),
            MathF.Min(a.B, b.B));

    public override string ToString() =>
        FormattableString.Invariant($"{R:F3},{G:F3},{B:F3}");
}
