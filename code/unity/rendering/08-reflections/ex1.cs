Vector3 camera = new Vector3(0, 0, -1);
ShowReflection("球の真ん中", camera, new Vector3(0, 0, -1));
ShowReflection("球の右上", camera, new Vector3(0.48f, 0.36f, -0.8f));
ShowReflection("球の右のふち", camera, new Vector3(0.96f, 0, -0.28f));
ShowReflection("球の上のふち", camera, new Vector3(0, 0.96f, -0.28f));
ShowReflection("球の上", camera, new Vector3(0, 0.6f, -0.8f));
ShowReflection("球の下", camera, new Vector3(0, -0.6f, -0.8f));
ShowReflection("床を見下ろす",
    new Vector3(0.8f, 0.6f, 0), new Vector3(0, 1, 0));
ShowReflection("斜めの壁",
    new Vector3(0, 0.6f, 0.8f), new Vector3(0.6f, 0, 0.8f));
ShowReflection("天井", new Vector3(0.28f, -0.96f, 0), new Vector3(0, -1, 0));

Console.WriteLine("[滑らかさ 段 明るさ]");
foreach (float smoothness in new[] { 1, 0.9f, 0.65f, 0.5f, 0.3f, 0 })
{
    float level = Reflection.GetMipLevel(smoothness);
    Print($"{smoothness:F2} {level:F2} {Reflection.SampleLevel(level):F3}");
}

static void ShowReflection(string name, Vector3 view, Vector3 normal)
{
    Vector3 direction = Reflection.Reflect(view, normal);
    Console.WriteLine($"[{name}]");
    Print($"R {direction}");
    Console.WriteLine($"面 {Reflection.GetFace(direction)}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class Reflection
{
    static readonly float[] levels =
        { 1, 0.9f, 0.7f, 0.45f, 0.26f, 0.1f, 0.05f };

    // view は、面からカメラへ向かう向き
    public static Vector3 Reflect(Vector3 view, Vector3 normal)
    {
        Vector3 i = new Vector3(-view.X, -view.Y, -view.Z);
        float twice = 2 * Vector3.Dot(i, normal);
        return new Vector3(i.X - twice * normal.X, i.Y - twice * normal.Y,
            i.Z - twice * normal.Z);
    }

    // 向きの先にある、箱の面の名前。同じ大きさの成分は出てこない
    public static string GetFace(Vector3 d)
    {
        float x = MathF.Abs(d.X), y = MathF.Abs(d.Y), z = MathF.Abs(d.Z);
        if (x > y && x > z) return d.X > 0 ? "+X" : "-X";
        if (y > z) return d.Y > 0 ? "+Y" : "-Y";
        return d.Z > 0 ? "+Z" : "-Z";
    }

    // PerceptualRoughnessToMipmapLevel と同じ計算
    public static float GetMipLevel(float smoothness)
    {
        float roughness = 1 - smoothness;
        return roughness * (1.7f - 0.7f * roughness) * 6;
    }

    public static float SampleLevel(float level)
    {
        int lower = Math.Min((int)level, 6), upper = Math.Min(lower + 1, 6);
        float t = level - lower;
        return levels[lower] + (levels[upper] - levels[lower]) * t;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static float Dot(Vector3 a, Vector3 b) =>
        a.X * b.X + a.Y * b.Y + a.Z * b.Z;

    // 計算の誤差だけの小さな値は、0 として表示する
    static float Zero(float x) => MathF.Abs(x) < 0.00001f ? 0 : x;

    public override string ToString() => FormattableString.Invariant(
        $"{Zero(X):F3},{Zero(Y):F3},{Zero(Z):F3}");
}
