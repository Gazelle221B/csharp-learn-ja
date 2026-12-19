// R、G、B、A の順。x は 0.6、y は −0.2 を詰めてある
Vector4 dxt5 = new Vector4(1, 0.4f, 1, 0.8f);
Vector4 plain = new Vector4(0.8f, 0.4f, 0.887f, 1);
Vector4 grain = new Vector4(1, 0.85f, 1, 0.35f);
Vector3 one = new Vector3(1, 1, 1);

Show("DXT5nm", dxt5, 1, grain, 0, -1, one);
Show("ふつう 細部あり", plain, 1, grain, 1, -1, one);
Show("元を弱く 細部を強く", plain, 0.5f, grain, 2, -1, one);
Show("UV を反転", dxt5, 1, grain, 1, 1, one);
Show("X を裏返す", dxt5, 1, grain, 1, -1, new Vector3(-1, 1, 2));
Show("X と Y を裏返す", dxt5, 1, grain, 1, -1, new Vector3(-1, -3, 1));
Show("Z を裏返す", dxt5, 1, grain, 1, -1, new Vector3(1, 1, -2));
// x が 0.9、y が 0.8。2 乗の合計が 1 を超えている
Show("傾きが大きすぎる", new Vector4(0.95f, 0.9f, 1, 1), 1, grain, 0, -1, one);

// 曲がった面の頂点の間。混ぜた接線と法線は、長さが 0.8 しかない
Console.WriteLine("[頂点の間]");
Vector3 between = Bump.ToWorld(Bump.Unpack(dxt5, 1),
    new Vector3(0.8f, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, -0.8f));
Print($"世界 {between}");

static void Show(string name, Vector4 main, float mainScale, Vector4 detail,
    float detailScale, float w, Vector3 scale)
{
    Vector3 a = Bump.Unpack(main, mainScale);
    Vector3 b = Bump.Unpack(detail, detailScale);
    Vector3 blended = Bump.Whiteout(a, b);
    // 裏返した物では、面の向きや接線の向きも裏返る
    Vector3 normal = new Vector3(0, 0, -MathF.Sign(scale.Z));
    Vector3 tangent = new Vector3(MathF.Sign(scale.X), 0, 0);
    Vector3 binormal = Bump.CreateBinormal(normal, tangent, w, scale);
    Console.WriteLine($"[{name}]");
    Print($"元 {a}");
    Print($"細 {b}");
    Print($"重 {blended}");
    Print($"B {binormal}");
    Print($"世界 {Bump.ToWorld(blended, tangent, binormal, normal)}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class Bump
{
    // 法線マップの色を、長さ 1 の向きに戻す
    public static Vector3 Unpack(Vector4 color, float scale)
    {
        float x = color.X * color.W * 2 - 1;
        float y = color.Y * 2 - 1;
        float z = MathF.Sqrt(Math.Max(0, 1 - x * x - y * y));
        return new Vector3(x * scale, y * scale, z).Normalized();
    }

    public static Vector3 Whiteout(Vector3 main, Vector3 detail)
    {
        return new Vector3(main.X + detail.X, main.Y + detail.Y,
            main.Z * detail.Z).Normalized();
    }

    public static Vector3 CreateBinormal(Vector3 normal, Vector3 tangent,
        float w, Vector3 scale)
    {
        float sign = w * (scale.X * scale.Y * scale.Z < 0 ? -1 : 1);
        return Vector3.Cross(normal, tangent) * sign;
    }

    // 接線空間の向きを、ワールド空間へ直す
    public static Vector3 ToWorld(Vector3 n, Vector3 tangent, Vector3 binormal,
        Vector3 normal)
    {
        return (tangent * n.X + binormal * n.Y + normal * n.Z).Normalized();
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector4(float X, float Y, float Z, float W);
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.X * scale, a.Y * scale, a.Z * scale);

    // a と b の両方に直角な向き
    public static Vector3 Cross(Vector3 a, Vector3 b) => new Vector3(
        a.Y * b.Z - a.Z * b.Y, a.Z * b.X - a.X * b.Z, a.X * b.Y - a.Y * b.X);

    public Vector3 Normalized() =>
        this * (1 / MathF.Sqrt(X * X + Y * Y + Z * Z));

    // 計算の誤差だけの小さな値は、0 として表示する
    static float Zero(float x) => MathF.Abs(x) < 0.00001f ? 0 : x;

    public override string ToString() => FormattableString.Invariant(
        $"{Zero(X):F3},{Zero(Y):F3},{Zero(Z):F3}");
}
