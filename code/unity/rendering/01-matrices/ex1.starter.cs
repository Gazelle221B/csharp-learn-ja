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
        // TODO: w = 1 と掛かって足し算になる場所に、移動量を入れる

        return m;
    }

    public static float[,] Scale(float x, float y, float z)
    {
        float[,] m = Identity();
        // TODO: 斜めの位置に、軸ごとの倍率を入れる

        return m;
    }

    // a × b。点には、右の b が先に効く
    public static float[,] Multiply(float[,] a, float[,] b)
    {
        // TODO: a の横一行と b の縦一列を、順に掛けて足す
        return a;
    }

    public static float[,] Combine((float[,] matrix, bool enabled)[] list)
    {
        float[,] combined = Identity();
        // TODO: 止めていない変換を、付いている順に掛け合わせる

        return combined;
    }

    // 点を (x, y, z, 1) として掛ける
    public static Vector3 Apply(float[,] m, Vector3 p)
    {
        // TODO: 行ごとに掛けて足す。w は 1 なので、4 列目もそのまま足す
        return p;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public override string ToString() =>
        FormattableString.Invariant($"{X + 0:F1},{Y + 0:F1},{Z + 0:F1}");
}
