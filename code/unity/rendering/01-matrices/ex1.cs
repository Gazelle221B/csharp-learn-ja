float[,] move = Transformations.Move(3, -1, 0.5f);
float[,] scale = Transformations.Scale(2, 0.5f, -1);
// Z まわりに 90° 回す。X 軸が Y 軸の向きへ移る
float[,] turn =
{
    { 0, -1, 0, 0 },
    { 1, 0, 0, 0 },
    { 0, 0, 1, 0 },
    { 0, 0, 0, 1 }
};
// X まわりと Y まわりに 90° 回す
float[,] turnX =
    { { 1, 0, 0, 0 }, { 0, 0, -1, 0 }, { 0, 1, 0, 0 }, { 0, 0, 0, 1 } };
float[,] turnY =
    { { 0, 0, 1, 0 }, { 0, 1, 0, 0 }, { -1, 0, 0, 0 }, { 0, 0, 0, 1 } };

// 付いている順に並べる。false は、チェックを外した変換
Show("拡大→移動", (scale, true), (move, true));
Show("移動→拡大", (move, true), (scale, true));
Show("拡大→回転→移動", (scale, true), (turn, true), (move, true));
Show("拡大→X 回転→移動", (scale, true), (turnX, true), (move, true));
Show("拡大→Y 回転→移動", (scale, true), (turnY, true), (move, true));
Show("回転を止める", (scale, true), (turn, false), (move, true));
Show("変換なし");

static void Show(string name, params (float[,], bool)[] transformations)
{
    Console.WriteLine($"[{name}]");
    float[,] m = Transformations.Combine(transformations);
    for (int row = 0; row < 4; row++)
    {
        float[] r = { m[row, 0], m[row, 1], m[row, 2], m[row, 3] };
        Print($"{r[0] + 0:F1} {r[1] + 0:F1} {r[2] + 0:F1} {r[3] + 0:F1}");
    }
    Print($"点 {Transformations.Apply(m, new Vector3(1, 2, 3))}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class Transformations
{
    // 斜めに 1、ほかは 0。どの点も動かさない
    public static float[,] Identity() => new float[,]
    {
        { 1, 0, 0, 0 },
        { 0, 1, 0, 0 },
        { 0, 0, 1, 0 },
        { 0, 0, 0, 1 }
    };

    public static float[,] Move(float x, float y, float z)
    {
        float[,] m = Identity();
        m[0, 3] = x;
        m[1, 3] = y;
        m[2, 3] = z;
        return m;
    }

    public static float[,] Scale(float x, float y, float z)
    {
        float[,] m = Identity();
        m[0, 0] = x;
        m[1, 1] = y;
        m[2, 2] = z;
        return m;
    }

    // a × b。点には、右の b が先に効く
    public static float[,] Multiply(float[,] a, float[,] b)
    {
        float[,] result = new float[4, 4];
        for (int row = 0; row < 4; row++)
            for (int column = 0; column < 4; column++)
                for (int i = 0; i < 4; i++)
                    result[row, column] += a[row, i] * b[i, column];
        return result;
    }

    public static float[,] Combine((float[,] matrix, bool enabled)[] list)
    {
        float[,] combined = Identity();
        foreach (var (matrix, enabled) in list)
            if (enabled) combined = Multiply(matrix, combined);
        return combined;
    }

    // 点を (x, y, z, 1) として掛ける
    public static Vector3 Apply(float[,] m, Vector3 p)
    {
        return new Vector3(
            m[0, 0] * p.X + m[0, 1] * p.Y + m[0, 2] * p.Z + m[0, 3],
            m[1, 0] * p.X + m[1, 1] * p.Y + m[1, 2] * p.Z + m[1, 3],
            m[2, 0] * p.X + m[2, 1] * p.Y + m[2, 2] * p.Z + m[2, 3]);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public override string ToString() =>
        FormattableString.Invariant($"{X + 0:F1},{Y + 0:F1},{Z + 0:F1}");
}
