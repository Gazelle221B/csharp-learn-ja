Vector3 up = new Vector3(0, 1, 0);
Vector3 slope = new Vector3(0.48f, 0.6f, 0.64f);
Vector3 ramp = new Vector3(0.6f, 0.8f, 0);
Vector3 side = new Vector3(0.866025f, 0.5f, 0); // 上から 60 度

Console.WriteLine("[折り返した向き]");
ShowVector("正面", Reflection.Reflect(up, up));
ShowVector("横から", Reflection.Reflect(new Vector3(0.6f, 0.8f, 0), up));
ShowVector("壁", Reflection.Reflect(new Vector3(0.36f, 0.48f, -0.8f),
    new Vector3(0, 0, -1)));
ShowVector("傾いた面", Reflection.Reflect(up, slope));
ShowVector("傾いた面の正面", Reflection.Reflect(ramp, ramp));

Console.WriteLine("[読んだ景色]");
Vector3 wall = new Vector3(1, 0, 0);
Vector3 view = new Vector3(0.6f, 0.8f, 0); // 見下ろすと、床が映る
foreach (float smoothness in new[] { 1, 0.5f, 0 })
    ShowVector(FormattableString.Invariant($"滑らかさ{smoothness:F1}"),
        Reflection.SampleEnvironment(wall, view, smoothness));
ShowVector("天井", Reflection.SampleEnvironment(up, up, 1));

Console.WriteLine("[フレネルの重み]");
ShowWeight("正面", 1, up, up);
ShowWeight("傾いた面の正面", 1, ramp, ramp);
ShowWeight("60度", 1, up, side);
ShowWeight("60度 強さ0.4", 0.4f, up, side);
ShowWeight("60度 強さ0", 0, up, side);
ShowWeight("真横", 1, up, new Vector3(1, 0, 0));
ShowWeight("裏", 1, up, new Vector3(0, -1, 0));

Console.WriteLine("[足す映り込み]");
Vector3 gold = new Vector3(0.9f, 0.6f, 0.2f), sky = new Vector3(1, 2, 0.5f);
Surface metal = new Surface(gold, 1, 1);
Surface paint = new Surface(gold, 0, 0.5f);
Show("磨いた金", metal, 0);
Show("粗い金", metal with { Smoothness = 0 }, 0);
Show("金 重み0.5", metal with { Smoothness = 0.5f }, 0.5f);
Show("塗料", paint, 0);
Show("塗料 60度", paint, 0.0625f);
Show("塗料 真横", paint, 1);
Show("半分金属", paint with { Metallic = 0.5f }, 0.25f);

void Show(string name, Surface surface, float weight) =>
    ShowVector(name, Reflection.GetReflection(surface, sky, weight));

static void ShowVector(string name, Vector3 value) =>
    Console.WriteLine($"{name}\n {value}");

static void ShowWeight(string name, float fresnel, Vector3 normal,
    Vector3 toCamera)
{
    float weight = Reflection.GetFresnelWeight(fresnel, normal, toCamera);
    Console.WriteLine(FormattableString.Invariant($"{name} {weight:F4}"));
}

record Surface(Vector3 Color, float Metallic, float Smoothness);

static class Reflection
{
    // toCamera は、面からカメラへ向かう矢印。矢印の長さはどれも 1
    public static Vector3 Reflect(Vector3 toCamera, Vector3 normal)
    {
        return normal * (2 * Vector3.Dot(toCamera, normal)) + toCamera * -1;
    }

    public static Vector3 SampleEnvironment(Vector3 normal, Vector3 toCamera,
        float smoothness)
    {
        float mip = Cubemap.PerceptualRoughnessToMipmapLevel(1 - smoothness);
        return Cubemap.Read(Reflect(toCamera, normal), mip);
    }

    public static float GetFresnelWeight(float fresnel, Vector3 normal,
        Vector3 toCamera)
    {
        float facing = Math.Clamp(Vector3.Dot(normal, toCamera), 0, 1);
        return fresnel * MathF.Pow(1 - facing, 4);
    }

    // environment は読んだ景色、weight はフレネルの重み
    public static Vector3 GetReflection(Surface surface, Vector3 environment,
        float weight)
    {
        float white = 0.04f, metallic = surface.Metallic;
        Vector3 specular = Vector3.Lerp(new Vector3(white, white, white),
            surface.Color, metallic);
        float bright = Math.Clamp(
            surface.Smoothness + 1 - 0.96f * (1 - metallic), 0, 1);
        Vector3 color = Vector3.Lerp(specular,
            new Vector3(bright, bright, bright), weight);
        float roughness = (1 - surface.Smoothness) * (1 - surface.Smoothness);
        return environment * color * (1 / (roughness * roughness + 1));
    }
}

// 六面の景色。ミップレベルが上がるほど、六面の平均の色へ近づける
static class Cubemap
{
    static readonly Vector3[] faces =
    {
        new Vector3(0.9f, 0.3f, 0.1f), new Vector3(0.1f, 0.3f, 0.9f), // 右、左
        new Vector3(0.8f, 0.9f, 1), new Vector3(0.2f, 0.1f, 0.1f), // 上、下
        new Vector3(0.1f, 0.8f, 0.2f), new Vector3(0.3f, 0.6f, 0.7f) // 奥、手前
    };
    static readonly Vector3 average = new Vector3(0.4f, 0.5f, 0.5f);

    // Core RP と同じ式。0 なら 0、1 なら 6 になる
    public static float PerceptualRoughnessToMipmapLevel(float roughness) =>
        roughness * (1.7f - 0.7f * roughness) * 6;

    public static Vector3 Read(Vector3 direction, float mip)
    {
        float x = MathF.Abs(direction.X), y = MathF.Abs(direction.Y);
        float z = MathF.Abs(direction.Z);
        int face = x >= y && x >= z ? (direction.X > 0 ? 0 : 1)
            : y >= z ? (direction.Y > 0 ? 2 : 3) : (direction.Z > 0 ? 4 : 5);
        return Vector3.Lerp(faces[face], average, mip / 6);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
    public static Vector3 operator *(Vector3 a, Vector3 b) =>
        new Vector3(a.X * b.X, a.Y * b.Y, a.Z * b.Z);
    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.X * scale, a.Y * scale, a.Z * scale);
    public static float Dot(Vector3 a, Vector3 b) =>
        a.X * b.X + a.Y * b.Y + a.Z * b.Z;

    // from から to へ、t の割合だけ進む
    public static Vector3 Lerp(Vector3 from, Vector3 to, float t) =>
        from * (1 - t) + to * t;

    public override string ToString() =>
        FormattableString.Invariant($"{X:F3} {Y:F3} {Z:F3}");
}
