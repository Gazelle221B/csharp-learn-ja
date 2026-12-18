// Z = −1 の面を 2 × 2 に分けた、左下の四角
Show("箱の四角",
    new float3(-1f, -1f, -1f), new float3(0f, -1f, -1f),
    new float3(-1f, 0f, -1f), new float3(0f, 0f, -1f));
Show("球へ移した四角",
    CubeToSphere(new float3(-1f, -1f, -1f)),
    CubeToSphere(new float3(0f, -1f, -1f)),
    CubeToSphere(new float3(-1f, 0f, -1f)),
    CubeToSphere(new float3(0f, 0f, -1f)));

// A は左下、B は右下、C は左上、D は右上
static void Show(string name, float3 pA, float3 pB, float3 pC, float3 pD)
{
    // 模様の右へ進む向きは、下の辺と上の辺で少し違う
    float3 tangentLow = normalize(pB - pA);
    float3 tangentHigh = normalize(pD - pC);
    float3 normalA = normalize(cross(pC - pA, tangentLow));
    float3 normalB = normalize(cross(pD - pB, tangentLow));
    float3 normalC = normalize(cross(pC - pA, tangentHigh));
    float3 normalD = normalize(cross(pD - pB, tangentHigh));

    Console.WriteLine($"[{name}]");
    Console.WriteLine($"下の接線\n{Format(tangentLow)}");
    Console.WriteLine($"上の接線\n{Format(tangentHigh)}");
    Console.WriteLine("法線 A・B・C・D");
    foreach (float3 normal in new[] { normalA, normalB, normalC, normalD })
        Console.WriteLine(Format(normal));
}

// 本文の補正式で、箱の表面の点を半径 1 の球へ移す
static float3 CubeToSphere(float3 p)
{
    float x2 = p.x * p.x, y2 = p.y * p.y, z2 = p.z * p.z;
    return new float3(
        p.x * MathF.Sqrt(1f - (y2 + z2) / 2f + y2 * z2 / 3f),
        p.y * MathF.Sqrt(1f - (x2 + z2) / 2f + x2 * z2 / 3f),
        p.z * MathF.Sqrt(1f - (x2 + y2) / 2f + x2 * y2 / 3f));
}

static float3 normalize(float3 v)
{
    float length = MathF.Sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
    return new float3(v.x / length, v.y / length, v.z / length);
}

static float3 cross(float3 a, float3 b) => new float3(
    a.y * b.z - a.z * b.y,
    a.z * b.x - a.x * b.z,
    a.x * b.y - a.y * b.x);

static string Format(float3 v) =>
    $"{Round(v.x)} {Round(v.y)} {Round(v.z)}";

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.0001f ? 0f : value):F3}");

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

    public static float3 operator -(float3 a, float3 b) =>
        new float3(a.x - b.x, a.y - b.y, a.z - b.z);
}
