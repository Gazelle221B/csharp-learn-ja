RoundedCube box = new RoundedCube(6, 4, 5, 1f);
box.Show("角", 0, 0, 0);
box.Show("向かいの角", 6, 4, 5);
box.Show("縦の辺", 6, 2, 0);
box.Show("手前の面", 3, 2, 0);

RoundedCube wide = new RoundedCube(6, 5, 8, 2f);
wide.Show("半径2の角の近く", 1, 0, 0);
wide.Show("半径2の上の面", 3, 5, 7);

class RoundedCube
{
    readonly int xSize, ySize, zSize;
    readonly float roundness;

    public RoundedCube(int xSize, int ySize, int zSize, float roundness)
    {
        this.xSize = xSize;
        this.ySize = ySize;
        this.zSize = zSize;
        this.roundness = roundness;
    }

    void GetVertex(int x, int y, int z, out Vector3 normal, out Vector3 vertex)
    {
        Vector3 point = new Vector3(x, y, z);
        // 内側の箱で、元の点にいちばん近い所
        Vector3 inner = new Vector3(
            Math.Clamp(x, roundness, xSize - roundness),
            Math.Clamp(y, roundness, ySize - roundness),
            Math.Clamp(z, roundness, zSize - roundness));
        normal = (point - inner).normalized;
        vertex = inner + normal * roundness;
    }

    public void Show(string name, int x, int y, int z)
    {
        GetVertex(x, y, z, out Vector3 normal, out Vector3 vertex);
        Console.WriteLine($"{name} ({x}, {y}, {z})");
        Console.WriteLine($"法線 {Format(normal)}");
        Console.WriteLine($"位置 {Format(vertex)}");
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

    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.x + b.x, a.y + b.y, a.z + b.z);

    public static Vector3 operator -(Vector3 a, Vector3 b) =>
        new Vector3(a.x - b.x, a.y - b.y, a.z - b.z);

    public static Vector3 operator *(Vector3 a, float s) =>
        new Vector3(a.x * s, a.y * s, a.z * s);

    // Unity と同じく、長さ 0 のときは 0 のまま返す
    public Vector3 normalized
    {
        get
        {
            float length = MathF.Sqrt(x * x + y * y + z * z);
            return length > 0f
                ? new Vector3(x / length, y / length, z / length)
                : this;
        }
    }
}
