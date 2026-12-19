Vector3 light = new Vector3(0.48f, 0.6f, -0.64f); // 光の来る向き。長さ 1

Show("等倍", new Vector3(1, 1, 1), new Vector3(1, 2, 0));
Show("X だけ 3 倍", new Vector3(3, 1, 1), new Vector3(1, 1, 0));
Show("軸ごとに違う", new Vector3(0.5f, 2, 4), new Vector3(2, -1, -2));
Show("X を裏返す", new Vector3(-1, 1, 1), new Vector3(1, 2, 0));
Show("光の反対側", new Vector3(1, 2, 1), new Vector3(-1, -1, 1));

// 二つの頂点の法線を、半分ずつ混ぜた画素
Vector3 scale = new Vector3(3, 1, 1);
Vector3 a = Surface.TransformNormal(new Vector3(1, 0, 0), scale);
Vector3 b = Surface.TransformNormal(new Vector3(1, 2, -2), scale);
Console.WriteLine("[混ざった法線]");
ShowColor(new Vector3((a.X + b.X) / 2, (a.Y + b.Y) / 2, (a.Z + b.Z) / 2));

void Show(string name, Vector3 scale, Vector3 normal)
{
    Console.WriteLine($"[{name}]");
    Vector3 world = Surface.TransformNormal(normal, scale);
    // 元の球の面に沿う向き。面に沿う向きは、倍率をそのまま掛けて移す
    Vector3 tangent = new Vector3(normal.Y * scale.X, -normal.X * scale.Y, 0);
    Print($"法線 {world}");
    Print($"接線と {Vector3.Zero(Vector3.Dot(world, tangent)):F3}");
    ShowColor(world);
}

void ShowColor(Vector3 normal)
{
    Print($"色 {Surface.NormalColor(normal)}");
    Print($"光 {Surface.Diffuse(normal, light)}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class Surface
{
    static readonly Vector3 albedo = new Vector3(0.8f, 0.4f, 0.2f);
    static readonly Vector3 lightColor = new Vector3(1, 0.9f, 0.5f);

    // 頂点シェーダーの仕事
    public static Vector3 TransformNormal(Vector3 normal, Vector3 scale)
    {
        return new Vector3(normal.X / scale.X, normal.Y / scale.Y,
            normal.Z / scale.Z).Normalized();
    }

    // ここから下は、フラグメントシェーダーの仕事
    public static Vector3 NormalColor(Vector3 interpolated)
    {
        Vector3 n = interpolated.Normalized();
        return new Vector3(n.X * 0.5f + 0.5f, n.Y * 0.5f + 0.5f,
            n.Z * 0.5f + 0.5f);
    }

    public static Vector3 Diffuse(Vector3 interpolated, Vector3 light)
    {
        float nDotL = Math.Clamp(
            Vector3.Dot(interpolated.Normalized(), light), 0, 1);
        return new Vector3(albedo.X * lightColor.X * nDotL,
            albedo.Y * lightColor.Y * nDotL, albedo.Z * lightColor.Z * nDotL);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static float Dot(Vector3 a, Vector3 b) =>
        a.X * b.X + a.Y * b.Y + a.Z * b.Z;

    public Vector3 Normalized()
    {
        float length = MathF.Sqrt(Dot(this, this));
        return new Vector3(X / length, Y / length, Z / length);
    }

    // 計算の誤差だけの小さな値は、0 として表示する
    public static float Zero(float x) => MathF.Abs(x) < 0.00001f ? 0 : x;

    public override string ToString() => FormattableString.Invariant(
        $"{Zero(X):F3},{Zero(Y):F3},{Zero(Z):F3}");
}
