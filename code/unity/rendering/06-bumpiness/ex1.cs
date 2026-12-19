// 下の行から順に、左から右へ並べた高さ。左半分は右上がり、右半分は下り
HeightMap map = new HeightMap(8, 4,
    0, 0.125f, 0.25f, 0.375f, 0.5f, 0.375f, 0.25f, 0.125f,
    0, 0.125f, 0.25f, 0.375f, 0.5f, 0.375f, 0.25f, 0.125f,
    0.25f, 0.375f, 0.5f, 0.625f, 0.75f, 0.625f, 0.5f, 0.375f,
    0.75f, 0.875f, 1, 0.75f, 0.25f, 0.5f, 0.25f, 0);

Show("右上がりの坂", 0.1875f, 0.25f, 4);
Show("下り坂", 0.8125f, 0.25f, 4);
Show("奥へ上る", 0.1875f, 0.5f, 2);
Show("でこぼこ", 0.4f, 0.8f, 2);
Show("左の端", 0, 0.3f, 3);
Show("平らにする", 0.4f, 0.8f, 0);
Show("逆のでこぼこ", 0.4f, 0.8f, -2);

void Show(string name, float u, float v, float scale)
{
    Console.WriteLine($"[{name}]");
    Print($"{map.GetSlope(u, v, scale)}");
    Print($"{map.GetNormal(u, v, scale)}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

class HeightMap(int width, int height, params float[] heights)
{
    // 長さを 1 にする前の向き
    public Vector3 GetSlope(float u, float v, float scale)
    {
        float du = 0.5f / width, dv = 0.5f / height;
        float u1 = Sample(u - du, v), u2 = Sample(u + du, v);
        float v1 = Sample(u, v - dv), v2 = Sample(u, v + dv);
        return new Vector3((u1 - u2) * scale, (v1 - v2) * scale, 1);
    }

    public Vector3 GetNormal(float u, float v, float scale)
    {
        Vector3 n = GetSlope(u, v, scale);
        float length = MathF.Sqrt(n.X * n.X + n.Y * n.Y + n.Z * n.Z);
        return new Vector3(n.X / length, n.Y / length, n.Z / length);
    }

    // 周りの 4 画素を混ぜて読む
    float Sample(float u, float v)
    {
        float x = u * width - 0.5f, y = v * height - 0.5f;
        int x0 = (int)MathF.Floor(x), y0 = (int)MathF.Floor(y);
        float Lerp(float a, float b, float t) => a + (b - a) * t;
        float lower = Lerp(Load(x0, y0), Load(x0 + 1, y0), x - x0);
        float upper = Lerp(Load(x0, y0 + 1), Load(x0 + 1, y0 + 1), x - x0);
        return Lerp(lower, upper, y - y0);
    }

    // 画像の外は、反対側から数え直す
    float Load(int x, int y) => heights[
        (y % height + height) % height * width + (x % width + width) % width];
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    // 計算の誤差だけの小さな値は、0 として表示する
    static float Zero(float x) => MathF.Abs(x) < 0.00001f ? 0 : x;

    public override string ToString() => FormattableString.Invariant(
        $"{Zero(X):F3},{Zero(Y):F3},{Zero(Z):F3}");
}
