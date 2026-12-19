ShowRotation(0, 0, 90);
ShowRotation(90, 90, 0);
ShowRotation(30, 45, 60);

Vector3[] points =
{
    new Vector3(3, 1, 6), new Vector3(3, 1, 12), new Vector3(3, 1, -6),
    new Vector3(0, 0, 0), new Vector3(0, 9, 0.001f)
};
ShowCamera("透視 f=2", Matrix.Camera(2, true), points);
ShowCamera("透視 f=0.5", Matrix.Camera(0.5f, true), points[0]);
ShowCamera("正射影", Matrix.Camera(2, false), points);

// 回転 → 移動 → 投影
float[,] view = Matrix.Multiply(Matrix.Camera(2, true), Matrix.Multiply(
    Matrix.Move(2, 0, 4), Matrix.Rotation(0, 0, 90)));
ShowCamera("合成", view, new Vector3(1, 0, 0), new Vector3(0, 1, 2));

// 投影 → 移動。写した画面を、右へ 1、奥へ 2 だけずらす
float[,] shifted = Matrix.Multiply(
    Matrix.Move(1, 0, 2), Matrix.Camera(2, true));
ShowCamera("写してから移動", shifted, points[0], points[1]);

// 回転の後の、三つの軸の向き
static void ShowRotation(float x, float y, float z)
{
    float[,] m = Matrix.Rotation(x, y, z);
    Print($"[回転 {x},{y},{z}]");
    Print($"X {Matrix.MultiplyPoint(m, new Vector3(1, 0, 0))}");
    Print($"Y {Matrix.MultiplyPoint(m, new Vector3(0, 1, 0))}");
    Print($"Z {Matrix.MultiplyPoint(m, new Vector3(0, 0, 1))}");
}

static void ShowCamera(string name, float[,] m, params Vector3[] points)
{
    Console.WriteLine($"[{name}]");
    foreach (Vector3 p in points)
    {
        Vector3 q = Matrix.MultiplyPoint(m, p);
        // 0 で割った結果は、どの比較も false になるので、ここで外れる
        bool visible = MathF.Abs(q.X) <= 10000 && MathF.Abs(q.Y) <= 10000
            && MathF.Abs(q.Z) <= 10000;
        Print($"({p.X},{p.Y},{p.Z})");
        Console.WriteLine(visible ? $" {q}" : " 描かない");
    }
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class Matrix
{
    public static float ToRadians(float degrees)
    {
        return degrees * MathF.PI / 180;
    }

    static float[,] RotateX(float degrees)
    {
        float s = MathF.Sin(ToRadians(degrees));
        float c = MathF.Cos(ToRadians(degrees));
        return new[,]
            { { 1, 0, 0, 0 }, { 0, c, -s, 0 }, { 0, s, c, 0 }, { 0, 0, 0, 1 } };
    }

    static float[,] RotateY(float degrees)
    {
        float s = MathF.Sin(ToRadians(degrees));
        float c = MathF.Cos(ToRadians(degrees));
        return new[,]
            { { c, 0, s, 0 }, { 0, 1, 0, 0 }, { -s, 0, c, 0 }, { 0, 0, 0, 1 } };
    }

    static float[,] RotateZ(float degrees)
    {
        float s = MathF.Sin(ToRadians(degrees));
        float c = MathF.Cos(ToRadians(degrees));
        return new[,]
            { { c, -s, 0, 0 }, { s, c, 0, 0 }, { 0, 0, 1, 0 }, { 0, 0, 0, 1 } };
    }

    // 点には Z → Y → X の順に効く
    public static float[,] Rotation(float x, float y, float z)
    {
        return Multiply(RotateX(x), Multiply(RotateY(y), RotateZ(z)));
    }

    public static float[,] Camera(float focalLength, bool perspective)
    {
        float[,] m = Move(0, 0, 0);
        m[2, 2] = 0;
        if (!perspective) return m;
        m[0, 0] = focalLength;
        m[1, 1] = focalLength;
        m[3, 2] = 1;
        m[3, 3] = 0;
        return m;
    }

    // 点を (x, y, z, 1) として掛ける
    public static Vector3 MultiplyPoint(float[,] m, Vector3 p)
    {
        float Row(int i) =>
            m[i, 0] * p.X + m[i, 1] * p.Y + m[i, 2] * p.Z + m[i, 3];
        float w = Row(3);
        return new Vector3(Row(0) / w, Row(1) / w, Row(2) / w);
    }

    public static float[,] Move(float x, float y, float z) => new[,]
        { { 1, 0, 0, x }, { 0, 1, 0, y }, { 0, 0, 1, z }, { 0, 0, 0, 1 } };

    public static float[,] Multiply(float[,] a, float[,] b)
    {
        float[,] result = new float[4, 4];
        for (int row = 0; row < 4; row++)
            for (int column = 0; column < 4; column++)
                for (int i = 0; i < 4; i++)
                    result[row, column] += a[row, i] * b[i, column];
        return result;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    // 計算の誤差だけの小さな値は、0 として表示する
    static float Zero(float x) => MathF.Abs(x) < 0.00001f ? 0 : x;

    public override string ToString() => FormattableString.Invariant(
        $"{Zero(X):F3},{Zero(Y):F3},{Zero(Z):F3}");
}
