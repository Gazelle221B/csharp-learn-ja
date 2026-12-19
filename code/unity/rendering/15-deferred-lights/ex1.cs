Camera down = new Camera(new Vector3(0.4f, 3, -4), new Vector3(1, 0, 0),
    new Vector3(0, 0.8f, 0.6f), new Vector3(0, -0.6f, 0.8f), 1, 0.5f, 50);
Camera right = new Camera(new Vector3(-2, 1, 1), new Vector3(0.8f, 0, -0.6f),
    new Vector3(0, 1, 0), new Vector3(0.6f, 0, 0.8f), 0.8f, 0.6f, 50);

Console.WriteLine("[見下ろす]");
Show(down, 0.5f, 0.5f, 5);
Show(down, 0.8f, 0.5f, 5);
Show(down, 0.8f, 0.9f, 10);
Show(down, 0.1f, 0.2f, 6);
Show(down, 0.5f, 0.9f, 50);
Console.WriteLine("[右を見る]");
Show(right, 0.5f, 0.5f, 3);
Show(right, 0.25f, 0.8f, 3);

static void Show(Camera camera, float u, float v, float depth)
{
    Print($"u{u:F2} v{v:F2} 深度{depth:F0}");
    if (camera.Rebuild(u, v, depth) is Vector3 position)
    {
        Console.WriteLine($"位置 {position}");
        Console.WriteLine($"色 {ToColor(position)}");
    }
    else
    {
        Console.WriteLine("何もない");
    }
}

static Vector3 ToColor(Vector3 position)
{
    return position.Map(x => Math.Clamp(x / 8 + 0.5f, 0, 1));
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// Right、Up、Forward は、カメラの右、上、前を指す長さ 1 の矢印
record Camera(Vector3 Position, Vector3 Right, Vector3 Up, Vector3 Forward,
    float HalfWidth, float HalfHeight, float Far)
{
    // 物がない画素なら null
    public Vector3? Rebuild(float u, float v, float depth)
    {
        if (depth == Far) return null;
        float x = (u * 2 - 1) * HalfWidth;
        float y = (v * 2 - 1) * HalfHeight;
        Vector3 ray = Forward + Right * x + Up * y;
        return Position + ray * depth;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.X * scale, a.Y * scale, a.Z * scale);

    // 三つの成分に、同じ計算をする
    public Vector3 Map(Func<float, float> convert) =>
        new Vector3(convert(X), convert(Y), convert(Z));

    // ごく小さい計算のずれと負の 0 を、0 にそろえる
    static float Zero(float x) => MathF.Abs(x) < 0.0001f ? 0 : x;

    public override string ToString() => FormattableString.Invariant(
        $"{Zero(X):F3},{Zero(Y):F3},{Zero(Z):F3}");
}
