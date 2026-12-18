Side front = new Side("Z = -1 の面",
    new float3(-1f, -1f, -1f), new float3(2f, 0f, 0f), new float3(0f, 2f, 0f));
Side right = new Side("X = 1 の面",
    new float3(1f, -1f, -1f), new float3(0f, 0f, 2f), new float3(0f, 2f, 0f));
Side back = new Side("Z = 1 の面",
    new float3(-1f, -1f, 1f), new float3(0f, 2f, 0f), new float3(2f, 0f, 0f));

foreach (Side side in new[] { front, right, back })
{
    Console.WriteLine($"[{side.name}]");
    Show(side, 0, 0);
    Show(side, 4, 1);
    Show(side, 1, 3);
}

// 一辺を 4 つに分けた面の、右へ column、上へ row 進んだ点
static void Show(Side side, int column, int row)
{
    float3 p = GetPoint(side, column, row, 4);
    Console.WriteLine(FormattableString.Invariant(
        $"({column}, {row}) {p.x:F1} {p.y:F1} {p.z:F1}"));
}

static float3 GetPoint(Side side, int column, int row, int resolution)
{
    float u = (float)column / resolution;
    float v = (float)row / resolution;
    return side.uvOrigin + side.uVector * u + side.vVector * v;
}

class Side
{
    public readonly string name;
    public readonly float3 uvOrigin, uVector, vVector;

    public Side(string name, float3 uvOrigin, float3 uVector, float3 vVector)
    {
        this.name = name;
        this.uvOrigin = uvOrigin;
        this.uVector = uVector;
        this.vVector = vVector;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct float3
{
    public float x, y, z;

    public float3(float x, float y, float z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    public static float3 operator +(float3 a, float3 b) =>
        new float3(a.x + b.x, a.y + b.y, a.z + b.z);

    public static float3 operator *(float3 a, float s) =>
        new float3(a.x * s, a.y * s, a.z * s);
}
