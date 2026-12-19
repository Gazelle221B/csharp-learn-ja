Vector3[] corners =
    { new Vector3(0, 0, 0), new Vector3(8, 0, 0), new Vector3(0, 0, 8) };
Light[] lights =
{
    new Light(new Vector3(2, 2, 1), 9, new Vector3(4, 2, 0.5f)),   // 橙
    new Light(new Vector3(3, -1, 3), 9, new Vector3(0, 0, 9)),     // 床の下
    new Light(new Vector3(4, 1, 2), 2, new Vector3(0.1f, 3, 0.4f)) // 緑
};
Floor floor = new Floor(corners, lights);

ShowPixel("頂点の上", 1, 0, 0);
ShowPixel("橙の近く", 0.75f, 0.125f, 0.125f);
ShowPixel("緑の真下", 0.25f, 0.5f, 0.25f);

Console.WriteLine("[環境光]");
foreach (Vector3 normal in new[] { new Vector3(0, 1, 0),
    new Vector3(0, -1, 0), new Vector3(1, 0, 0), new Vector3(0, 0.6f, 0.8f) })
    Print($"{Floor.SampleSH(normal)}");

void ShowPixel(string name, float a, float b, float c)
{
    Console.WriteLine($"[{name}]");
    Vector3 position = corners[0] * a + corners[1] * b + corners[2] * c;
    Print($"画素 {floor.AddLights(position, Floor.Up)}");
    Print($"頂点 {floor.VertexLight(a, b, c)}");
    Print($"全部 {floor.Full(a, b, c, false)}");
    Print($" 頂点 {floor.Full(a, b, c, true)}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

class Floor(Vector3[] corners, Light[] lights)
{
    public static readonly Vector3 Up = new Vector3(0, 1, 0);
    static readonly Vector3 albedo = new Vector3(0.5f, 0.8f, 1);
    static readonly Vector3 mainLight = new Vector3(0.3f, 0.25f, 0.2f);

    public Vector3 AddLights(Vector3 position, Vector3 normal)
    {
        Vector3 color = new Vector3(0, 0, 0);
        foreach (Light light in lights)
        {
            Vector3 direction = (light.Position - position).Normalized();
            float nDotL = Math.Clamp(Vector3.Dot(normal, direction), 0, 1);
            color += light.Color * (light.Attenuation(position) * nDotL);
        }
        return color;
    }

    // a、b、c は、三つの頂点の値を混ぜる重み
    public Vector3 VertexLight(float a, float b, float c)
    {
        return AddLights(corners[0], Up) * a + AddLights(corners[1], Up) * b
            + AddLights(corners[2], Up) * c;
    }

    public static Vector3 SampleSH(Vector3 normal)
    {
        // XYZ は向きごとの差、W は平均
        var red = (new Vector3(0.1f, -0.2f, 0), 0.15f);
        var green = (new Vector3(0, 0.1f, 0.05f), 0.3f);
        var blue = (new Vector3(-0.1f, 0.35f, 0.1f), 0.4f);
        float Evaluate((Vector3 xyz, float w) sh)
        {
            return Math.Max(0, sh.w + Vector3.Dot(sh.xyz, normal));
        }
        return new Vector3(Evaluate(red), Evaluate(green), Evaluate(blue));
    }

    public Vector3 Full(float a, float b, float c, bool perVertex)
    {
        Vector3 position = corners[0] * a + corners[1] * b + corners[2] * c;
        Vector3 additional = perVertex
            ? VertexLight(a, b, c) : AddLights(position, Up);
        return (mainLight + additional + SampleSH(Up)) * albedo;
    }
}

record struct Light(Vector3 Position, float Range, Vector3 Color)
{
    public float Attenuation(Vector3 pixel)
    {
        Vector3 offset = Position - pixel;
        float squared = Vector3.Dot(offset, offset);
        float factor = squared / (Range * Range);
        float smooth = Math.Clamp(1 - factor * factor, 0, 1);
        return smooth * smooth / squared;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
    public static Vector3 operator -(Vector3 a, Vector3 b) =>
        new Vector3(a.X - b.X, a.Y - b.Y, a.Z - b.Z);
    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.X * scale, a.Y * scale, a.Z * scale);
    public static Vector3 operator *(Vector3 a, Vector3 b) =>
        new Vector3(a.X * b.X, a.Y * b.Y, a.Z * b.Z);

    public static float Dot(Vector3 a, Vector3 b) =>
        a.X * b.X + a.Y * b.Y + a.Z * b.Z;

    public Vector3 Normalized() => this * (1 / MathF.Sqrt(Dot(this, this)));

    // 計算の誤差だけの小さな値は、0 として表示する
    static float Zero(float x) => MathF.Abs(x) < 0.00001f ? 0 : x;

    public override string ToString() => FormattableString.Invariant(
        $"{Zero(X):F3},{Zero(Y):F3},{Zero(Z):F3}");
}
