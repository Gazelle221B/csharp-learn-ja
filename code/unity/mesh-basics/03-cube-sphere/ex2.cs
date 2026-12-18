CubeSphere small = new CubeSphere(4, 1f);
small.Show(4, 3, 2);
small.Show(0, 0, 0);

CubeSphere large = new CubeSphere(5, 2f);
large.Show(5, 4, 2);
large.Show(1, 5, 3);
large.Show(2, 1, 0);

class CubeSphere
{
    readonly int gridSize;
    readonly float radius;

    public CubeSphere(int gridSize, float radius)
    {
        this.gridSize = gridSize;
        this.radius = radius;
    }

    void GetVertex(int x, int y, int z, out Vector3 normal, out Vector3 vertex)
    {
        Vector3 v = new Vector3(
            x * 2f / gridSize - 1f,
            y * 2f / gridSize - 1f,
            z * 2f / gridSize - 1f);
        float x2 = v.x * v.x;
        float y2 = v.y * v.y;
        float z2 = v.z * v.z;
        Vector3 s = new Vector3(
            v.x * MathF.Sqrt(1f - y2 / 2f - z2 / 2f + y2 * z2 / 3f),
            v.y * MathF.Sqrt(1f - x2 / 2f - z2 / 2f + x2 * z2 / 3f),
            v.z * MathF.Sqrt(1f - x2 / 2f - y2 / 2f + x2 * y2 / 3f));
        // 球では、中心から点への向きがそのまま法線になる
        normal = s;
        vertex = normal * radius;
    }

    public void Show(int x, int y, int z)
    {
        GetVertex(x, y, z, out Vector3 normal, out Vector3 vertex);
        Console.WriteLine(FormattableString.Invariant(
            $"半径 {radius} の ({x}, {y}, {z})"));
        Console.WriteLine($"法線 {Format(normal)}");
        Console.WriteLine($"位置 {Format(vertex)}");
        Console.WriteLine($"法線の長さ {Format(normal.magnitude)}");
    }

    static string Format(Vector3 v) =>
        $"{Format(v.x)} {Format(v.y)} {Format(v.z)}";

    // 0 に負の符号が付いても、同じ 0 として表示する
    static string Format(float value) => FormattableString.Invariant(
        $"{(MathF.Abs(value) < 0.0001f ? 0f : value):F3}");
}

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

    public static Vector3 operator *(Vector3 a, float s) =>
        new Vector3(a.x * s, a.y * s, a.z * s);

    public float magnitude => MathF.Sqrt(x * x + y * y + z * z);
}
