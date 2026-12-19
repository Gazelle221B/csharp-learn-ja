// 床の上の、真下から少しずつ離れた画素
SpotLight lamp = new SpotLight(
    new Vector3(0, 2, 0), new Vector3(0, -1, 0), 4, 50, 90);
Console.WriteLine("[真下を向いた光]");
foreach (float x in new[] { 0, 0.5f, 1.2f, -1.2f, 2.5f })
    Show(lamp, new Vector3(x, 0, 0));
Console.WriteLine("[届く範囲の端]");
Show(lamp, new Vector3(0, 1, 0));
Show(lamp, new Vector3(0, -2, 0));
Show(lamp, new Vector3(0, -4, 0));
Show(lamp, new Vector3(0, 3, 0));

Console.WriteLine("[斜め ふちがくっきり]");
SpotLight sharp = new SpotLight(
    new Vector3(1, 3, -1), new Vector3(0.6f, -0.8f, 0), 10, 60, 60);
Show(sharp, new Vector3(3, 0, -0.5f));
Show(sharp, new Vector3(0, 0, -1));

Console.WriteLine("[くっきりしたふちの上]");
SpotLight edge = new SpotLight(
    new Vector3(0, 2, 0), new Vector3(0, -1, 0), 4, 50, 50);
Show(edge, new Vector3(0.93f, 0, 0));
Console.WriteLine("[1 より近い]");
Show(edge, new Vector3(0, 1.5f, 0));

static void Show(SpotLight light, Vector3 position)
{
    Vector3 direction = light.GetDirection(position);
    float distance = light.DistanceAttenuation(position);
    float angle = light.AngleAttenuation(direction);
    Print($"({position.X},{position.Y},{position.Z})");
    Print($" 向き {direction}");
    Print($" 距離 {distance:F3} 角度 {angle:F3}");
    Print($" 光 {distance * angle:F3}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// Direction は、光の中心が向かう向き。長さ 1
class SpotLight(Vector3 position, Vector3 direction, float range, float inner,
    float outer)
{
    // 画素から光への向き
    public Vector3 GetDirection(Vector3 pixel)
    {
        return (position - pixel).Normalized();
    }

    public float DistanceAttenuation(Vector3 pixel)
    {
        Vector3 offset = position - pixel;
        float squared = Vector3.Dot(offset, offset); // 距離の 2 乗
        float factor = squared / (range * range);
        float smooth = Math.Clamp(1 - factor * factor, 0, 1);
        return smooth * smooth / squared;
    }

    // toLight は、画素から光への向き
    public float AngleAttenuation(Vector3 toLight)
    {
        float cosInner = MathF.Cos(inner / 2 * MathF.PI / 180);
        float cosOuter = MathF.Cos(outer / 2 * MathF.PI / 180);
        float cosAngle = -Vector3.Dot(direction, toLight);
        float difference = Math.Max(cosInner - cosOuter, 0.001f);
        float t = Math.Clamp((cosAngle - cosOuter) / difference, 0, 1);
        return t * t;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator -(Vector3 a, Vector3 b) =>
        new Vector3(a.X - b.X, a.Y - b.Y, a.Z - b.Z);

    public static float Dot(Vector3 a, Vector3 b) =>
        a.X * b.X + a.Y * b.Y + a.Z * b.Z;

    public Vector3 Normalized()
    {
        float length = MathF.Sqrt(Dot(this, this));
        return new Vector3(X / length, Y / length, Z / length);
    }

    public override string ToString() =>
        FormattableString.Invariant($"{X + 0:F2},{Y + 0:F2},{Z + 0:F2}");
}
