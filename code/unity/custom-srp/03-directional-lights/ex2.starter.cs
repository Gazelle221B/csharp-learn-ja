Vector3 white = new Vector3(1, 1, 1);
Vector3 up = new Vector3(0, 1, 0);
Vector3 slant = new Vector3(0.6f, 0.8f, 0);
Material brown = new Material(new Vector3(0.4f, 0.2f, 0.1f), 0, 0);

Console.WriteLine("[配分]");
foreach (float metallic in new[] { 0, 0.25f, 0.5f, 1 })
{
    Material material = brown with { Metallic = metallic };
    Print($"金属らしさ{metallic:F2}");
    Console.WriteLine($"拡散 {Lighting.GetDiffuse(material)}");
    Console.WriteLine($"光沢 {Lighting.GetSpecular(material)}");
}

Console.WriteLine("[光沢の強さ]");
ShowStrength("正面 滑0", 0, up, up);
ShowStrength("正面 滑0.5", 0.5f, up, up);
ShowStrength("斜め 滑0", 0, up, slant);
ShowStrength("斜め 滑0.5", 0.5f, up, slant);
ShowStrength("斜め 滑1", 1, up, slant);
ShowStrength("低い光 滑0", 0, new Vector3(0.96f, 0.28f, 0),
    new Vector3(-0.96f, 0.28f, 0));
ShowStrength("反対向き 滑0", 0, up, new Vector3(0, -1, 0));
ShowStrength("裏の中間方向", 0.5f, up * -1, up * -1);

Console.WriteLine("[返す光]");
Show("正面", brown, up, up, white);
Show("ななめの光", brown, slant, up, white);
Show("金属", brown with { Metallic = 1, Smoothness = 0.5f }, up, up, white);
Show("色と強さ", brown with { Metallic = 0.5f, Smoothness = 0.5f }, slant,
    new Vector3(-0.6f, 0.8f, 0), new Vector3(2, 1, 0.5f));
Show("裏の光", brown, new Vector3(0, -1, 0), slant, white);

Console.WriteLine("[半透明 α0.25]");
Vector3 sky = new Vector3(0.2f, 0.4f, 0.8f);
Material glass = brown with { Smoothness = 0.5f, Alpha = 0.25f };
ShowGlass("Fade", glass);
ShowGlass("Transparent", glass with { PremultiplyAlpha = true });

void ShowStrength(string name, float smoothness, Vector3 light, Vector3 view)
{
    float strength = Lighting.GetStrength(smoothness, up, light, view);
    Print($"{name} {strength:F4}");
}

void Show(string name, Material material, Vector3 light, Vector3 view,
    Vector3 lightColor) => Console.WriteLine(
        $"{name}\n {Lighting.Evaluate(material, up, light, view, lightColor)}");

void ShowGlass(string name, Material material)
{
    Vector3 color = Lighting.Evaluate(material, up, up, up, white);
    Console.WriteLine($"{name}\n {Lighting.Blend(material, color, sky)}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// PremultiplyAlpha が true なら、シェーダーの中で拡散だけを先に薄くする
record Material(Vector3 Color, float Metallic, float Smoothness,
    float Alpha = 1, bool PremultiplyAlpha = false);

static class Lighting
{
    public static Vector3 GetDiffuse(Material material)
    {
        // TODO: 基本色のうち、広がる光へ回す分を求める
        return material.Color;
    }

    public static Vector3 GetSpecular(Material material)
    {
        // TODO: 白の 0.04 から基本色へ、金属らしさの割合だけ近づける
        return material.Color;
    }

    // n は法線、l は光へ、v はカメラへ向かう矢印。どれも長さは 1
    public static float GetStrength(float smoothness, Vector3 n, Vector3 l,
        Vector3 v)
    {
        // TODO: 中間の向き h を作り、本文の式で光沢の強さを求める
        return 1;
    }

    public static Vector3 Evaluate(Material material, Vector3 n, Vector3 l,
        Vector3 v, Vector3 lightColor)
    {
        // TODO: 光の量 × 光の色 × (拡散 ＋ 光沢 × 強さ) を求める
        return lightColor;
    }

    // color はシェーダーが返した色、screen は先に描いてある色
    public static Vector3 Blend(Material material, Vector3 color,
        Vector3 screen)
    {
        // TODO: Transparent は One、Fade は SrcAlpha で、色を重ねる
        return color;
    }

    static float Square(float value) => value * value;
    static float Saturate(float value) => Math.Clamp(value, 0, 1);
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
    public static Vector3 operator *(Vector3 a, Vector3 b) =>
        new Vector3(a.X * b.X, a.Y * b.Y, a.Z * b.Z);
    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.X * scale, a.Y * scale, a.Z * scale);
    public static float Dot(Vector3 a, Vector3 b) =>
        a.X * b.X + a.Y * b.Y + a.Z * b.Z;

    // 長さを 1 にする。長さがほとんどなければ、0 のまま返す
    public Vector3 SafeNormalize()
    {
        float length = MathF.Sqrt(Dot(this, this));
        return length < 0.0001f ? new Vector3(0, 0, 0) : this * (1 / length);
    }

    public override string ToString() =>
        FormattableString.Invariant($"{X:F3} {Y:F3} {Z:F3}");
}
