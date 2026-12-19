const float S = 0.70710678f; // 45° に傾いた向きの成分
Vector4[] planes =
{
    new Vector4(S, 0, S, 0), new Vector4(-S, 0, S, 0),
    new Vector4(0, S, S, -2 * S), new Vector4(0, -S, S, 2 * S),
    new Vector4(0, 0, 1, -0.3f), new Vector4(0, 0, -1, 50)
};

Vector3[] inside = Move(0, 2, 10), outLeft = Move(-12, 2, 10);
Vector3[] nearLeft = Move(-10.5f, 2, 10);
Vector3 left = outLeft[0], center = inside[0];
Vector3 right = new Vector3(13, 2, 10), below = new Vector3(0, -11, 10);

Show("内側", inside, 1);
Show("内側の端", Move(9, 2, 10), 1);
Show("左の外", outLeft, 1);
Show("右の外", Move(13, 2, 10), 1);
Show("下の外", Move(0, -10, 10), 1);
Show("上の外", Move(0, 14, 10), 1);
Show("少し左", nearLeft, 1);
Show("少し左 強さ0.4", nearLeft, 0.4f);
Show("左の外 強さ4", outLeft, 4);
Show("二つだけ左 A", [center, left, outLeft[1]], 1);
Show("二つだけ左 B", [left, center, outLeft[1]], 1);
Show("二つだけ左 C", [left, outLeft[1], center], 1);
Show("別々の面", [left, right, below], 1);
Show("面の上", [new Vector3(-2, 2, 2), new Vector3(-4, 2, 4),
    new Vector3(-3, 3, 3)], 1);
Show("手前の外", [new Vector3(0, 2, 0.1f), new Vector3(0, 2.05f, 0.2f),
    new Vector3(0.05f, 2, 0.1f)], 1);
Show("奥の外", Move(0, 2, 80), 1);

// x, y, z の近くに置いた三角形
static Vector3[] Move(float x, float y, float z) =>
    [new Vector3(x, y, z), new Vector3(x, y + 0.2f, z),
        new Vector3(x + 0.2f, y, z)];

void Show(string name, Vector3[] triangle, float strength)
{
    float a = new Culling(planes, 0.5f).GetFactor(triangle, strength, 8);
    float b = new Culling(planes, 0).GetFactor(triangle, strength, 8);
    Print($"{name} {a:F0} {b:F0}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

record Culling(Vector4[] Planes, float CullingBias)
{
    // 映る側なら正、外なら負
    static float GetDistance(Vector3 p, Vector4 plane)
    {
        return p.X * plane.X + p.Y * plane.Y + p.Z * plane.Z + plane.W;
    }

    bool IsCulled(Vector3[] triangle, float strength)
    {
        float bias = -CullingBias * strength;
        for (int i = 0; i < 4; i++)
        {
            if (GetDistance(triangle[0], Planes[i]) < bias
                && GetDistance(triangle[1], Planes[i]) < bias
                && GetDistance(triangle[2], Planes[i]) < bias) return true;
        }
        return false;
    }

    public float GetFactor(Vector3[] triangle, float strength, float factor)
    {
        return IsCulled(triangle, strength) ? 0 : factor;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z);
record struct Vector4(float X, float Y, float Z, float W);
