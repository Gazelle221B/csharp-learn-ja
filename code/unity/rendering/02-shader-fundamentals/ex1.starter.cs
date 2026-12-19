VertexData[] triangle =
{
    new(new Vector3(-0.5f, -0.5f, 0.5f), new Vector2(0, 0)),
    new(new Vector3(1, -0.5f, 1), new Vector2(1, 0)),
    new(new Vector3(-0.5f, 1, -1), new Vector2(0, 1))
};

Show("等倍", new Vector4(1, 1, 0, 0));
Show("Tiling 2,3", new Vector4(2, 3, 0.25f, 0.5f));
Show("負の値", new Vector4(-1, 0.5f, 0.5f, -0.75f));

void Show(string name, Vector4 st)
{
    Console.WriteLine($"[{name}]");
    Interpolators a = MyShader.Vertex(triangle[0], st);
    Interpolators b = MyShader.Vertex(triangle[1], st);
    Interpolators c = MyShader.Vertex(triangle[2], st);
    foreach (var (wa, wb, wc) in new[]
        { (0, 0, 1), (0, 1, 0), (0.5f, 0.25f, 0.25f), (0.25f, 0.5f, 0.25f) })
    {
        Interpolators i = MyShader.Interpolate(a, b, c, wa, wb, wc);
        Print($"[{wa} {wb} {wc}]");
        Print($"uv {i.Uv.X:F3},{i.Uv.Y:F3}");
        Print($"UV {MyShader.FragmentUV(i)}");
        // 位置は ST で変わらないので、等倍のときだけ出す
        if (name == "等倍") Print($"LP {MyShader.FragmentLocalPos(i)}");
    }
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class MyShader
{
    public static Interpolators Vertex(VertexData v, Vector4 st) =>
        new Interpolators(TransformTex(v.Uv, st), v.Position);

    static Vector2 TransformTex(Vector2 uv, Vector4 st)
    {
        // TODO: Tiling を掛けてから、Offset を足す
        return uv;
    }

    // 三つの頂点の値を、重みで混ぜる
    public static Interpolators Interpolate(Interpolators a, Interpolators b,
        Interpolators c, float wa, float wb, float wc)
    {
        // TODO: UV と位置の成分ごとに、頂点の値へ重みを掛けて足す
        return a;
    }

    public static Vector4 FragmentUV(Interpolators i)
    {
        // TODO: frac(i.uv)。負の値でも、0 以上 1 未満の小数部にする
        return new Vector4(i.Uv.X, i.Uv.Y, 0, 1);
    }

    public static Vector4 FragmentLocalPos(Interpolators i)
    {
        // TODO: −0.5〜0.5 を 0〜1 にずらし、saturate で範囲に収める
        return new Vector4(i.Local.X, i.Local.Y, i.Local.Z, 1);
    }
}

record struct VertexData(Vector3 Position, Vector2 Uv);
record struct Interpolators(Vector2 Uv, Vector3 Local);

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector2(float X, float Y);
record struct Vector3(float X, float Y, float Z);
record struct Vector4(float X, float Y, float Z, float W)
{
    public override string ToString() => FormattableString.Invariant(
        $"{X + 0:F3},{Y + 0:F3},{Z + 0:F3},{W + 0:F3}");
}
