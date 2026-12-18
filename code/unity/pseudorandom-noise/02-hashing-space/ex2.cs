ShowSphere(0.6f, 0.3f);
ShowSphere(0.1f, 0.2f);
ShowSphere(0.8f, 0.9f);
ShowSphere(0.1f, 0.8f);
ShowTorus(0.25f, 0.25f);
ShowTorus(0.62f, 0.85f);
ShowTorus(0.17f, 0.4f);

static void ShowSphere(float u, float v) => Show("球", u, v, Sphere(u, v));

static void ShowTorus(float u, float v) => Show("輪", u, v, Torus(u, v));

static void Show(string name, float u, float v, SurfacePoint point)
{
    Console.WriteLine(FormattableString.Invariant(
        $"[{name} {u:F2} {v:F2}]"));
    Console.WriteLine($"点 {Format(point.position)}");
    Console.WriteLine($"法線 {Format(normalize(point.normal))}");
}

// 正方形の点を八面体に折り、半径 0.5 の球まで押し出す
static SurfacePoint Sphere(float u, float v)
{
    float x = u - 0.5f, y = v - 0.5f;
    float z = 0.5f - MathF.Abs(x) - MathF.Abs(y);
    float offset = MathF.Max(-z, 0f);
    x += x < 0f ? offset : -offset;
    y += y < 0f ? offset : -offset;
    float radius = 0.5f / MathF.Sqrt(x * x + y * y + z * z);
    float3 position = new float3(x * radius, y * radius, z * radius);
    return new SurfacePoint { position = position, normal = position };
}

// 大きい円の半径は 0.375、断面の円の半径は 0.125
static SurfacePoint Torus(float u, float v)
{
    float sine = MathF.Sin(2f * MathF.PI * u);
    float cosine = MathF.Cos(2f * MathF.PI * u);
    float height = 0.125f * MathF.Sin(2f * MathF.PI * v);
    float ring = 0.375f + 0.125f * MathF.Cos(2f * MathF.PI * v);
    float3 position = new float3(ring * sine, height, ring * cosine);
    float3 normal = new float3(
        position.x - 0.375f * sine, height, position.z - 0.375f * cosine);
    return new SurfacePoint { position = position, normal = normal };
}

static float3 normalize(float3 v)
{
    float length = MathF.Sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
    return new float3(v.x / length, v.y / length, v.z / length);
}

static string Format(float3 v) => $"{Round(v.x)} {Round(v.y)} {Round(v.z)}";

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.0001f ? 0f : value):F3}");

struct SurfacePoint
{
    public float3 position, normal;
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
}
