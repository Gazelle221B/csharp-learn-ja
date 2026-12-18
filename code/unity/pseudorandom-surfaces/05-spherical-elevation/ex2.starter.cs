Show("北の端", new float3(0f, 1f, 0f), 0.25f,
    new float3(0.375f, 0.75f, 0.5f), new float3(1f, 0f, 0f));
Show("へこんだ横の面", new float3(0.6f, 0f, 0.8f), -0.2f,
    new float3(0.4f, -0.6f, -0.3f), new float3(0.8f, 0f, -0.6f));
Show("斜めの接線", new float3(0.48f, 0.6f, 0.64f), 0.5f,
    new float3(-0.9f, 0.3f, 0.75f), new float3(0.36f, -0.8f, 0.48f));
Show("接線のない球", new float3(0.48f, -0.6f, -0.64f), 0.25f,
    new float3(0.5f, 1f, -0.25f), new float3(0f, 0f, 0f));

// p は元の頂点、h は変位、derivatives はノイズから受け取った傾き
static void Show(string name, float3 p, float h,
    float3 derivatives, float3 tangent)
{
    Console.WriteLine($"[{name}]");
    Console.WriteLine($"位置 {Format(p * (1f + h))}");
    float3 slope = GetSlope(derivatives, h);
    float3 surfaceSlope = ProjectToPlane(slope, p);
    Console.WriteLine($"傾き {Format(slope)}");
    Console.WriteLine("面に沿う傾き");
    Console.WriteLine($" {Format(surfaceSlope)}");
    Console.WriteLine($"法線 {Format(GetNormal(p, surfaceSlope))}");
    if (dot(tangent, tangent) > 0f)
        Console.WriteLine($"接線 {Format(GetTangent(p, slope, tangent))}");
    else
        Console.WriteLine("接線なし");
}

// 変形した球の上で、進む距離あたりの傾きに直す
static float3 GetSlope(float3 derivatives, float h)
{
    // TODO: 変形後の半径で割る
    return derivatives;
}

// 外向き p に沿う分を取り除き、接平面に残る傾きを返す
static float3 ProjectToPlane(float3 slope, float3 p)
{
    // TODO: p の方向へ伸びている分を、slope から引く
    return slope;
}

static float3 GetNormal(float3 p, float3 surfaceSlope)
{
    // TODO: 斜面が上がる側から遠ざけ、長さを 1 にする
    return p;
}

static float3 GetTangent(float3 p, float3 slope, float3 tangent)
{
    // TODO: 接線の方向の傾きだけ外向きに足し、長さを 1 にする
    return tangent;
}

static float dot(float3 a, float3 b) => a.x * b.x + a.y * b.y + a.z * b.z;

static float3 normalize(float3 v) => v / MathF.Sqrt(dot(v, v));

static string Format(float3 v) => $"{Round(v.x)} {Round(v.y)} {Round(v.z)}";

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F3}");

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

    public static float3 operator -(float3 a, float3 b) =>
        new float3(a.x - b.x, a.y - b.y, a.z - b.z);

    public static float3 operator *(float3 a, float s) =>
        new float3(a.x * s, a.y * s, a.z * s);

    public static float3 operator /(float3 a, float s) =>
        new float3(a.x / s, a.y / s, a.z / s);
}
