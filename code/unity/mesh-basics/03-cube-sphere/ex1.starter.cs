Show(10, 5, 5, 0);
Show(10, 10, 10, 10);
Show(10, 10, 9, 5);
Show(8, 1, 8, 3);

static void Show(int gridSize, int x, int y, int z)
{
    Vector3 v = new Vector3(
        ToCube(x, gridSize), ToCube(y, gridSize), ToCube(z, gridSize));
    Console.WriteLine($"分割 {gridSize} の ({x}, {y}, {z})");
    Console.WriteLine($"箱 {Format(v)}");
    Console.WriteLine($"球 {Format(ToSphere(v))}");
}

static float ToCube(int position, int gridSize)
{
    // TODO: 0 〜 gridSize の整数を、−1 〜 1 の小数に直す
    return position;
}

static Vector3 ToSphere(Vector3 v)
{
    // TODO: 原点からの向きを保ったまま、長さを 1 にする
    return v;
}

static string Format(Vector3 v) =>
    $"{Round(v.x)} {Round(v.y)} {Round(v.z)}";

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.0001f ? 0f : value):F3}");

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct Vector3
{
    public float x, y, z;

    public Vector3(float x, float y, float z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    public static Vector3 operator /(Vector3 a, float s) =>
        new Vector3(a.x / s, a.y / s, a.z / s);

    public float magnitude => MathF.Sqrt(x * x + y * y + z * z);
}
