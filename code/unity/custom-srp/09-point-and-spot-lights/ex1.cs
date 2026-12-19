Vector3 up = new Vector3(0, 1, 0), floor = new Vector3(0, 0, 0);

Console.WriteLine("[光を見る向き]");
ShowDirection("真上", new Vector3(0, 2, 0), floor);
ShowDirection("右上", new Vector3(3, 4, 0), floor);
ShowDirection("床の端から", new Vector3(1, 3, 5), new Vector3(3, 2, 3));
ShowDirection("同じ所", new Vector3(1, 2, 3), new Vector3(1, 2, 3));
ShowDirection("極近", new Vector3(0, 0.001f, 0), floor);

Console.WriteLine("[距離の係数 Range4]");
foreach (float distance in new[] { 0.5f, 1, 2, 3, 4, 5 })
    ShowAttenuation(distance, 4);
Console.WriteLine("[Rangeを変える]");
ShowAttenuation(2, 2.5f);
ShowAttenuation(2, 8);
Console.WriteLine("[とても近い]");
ShowAttenuation(0.001f, 4);
ShowAttenuation(0, 4);

Console.WriteLine("[床に届く光]");
PointLight orange = new PointLight(new Vector3(0, 2, 0), 4,
    new Vector3(2, 1, 0.5f));
Show("真下", orange, floor, up);
Show("横へ1", orange, new Vector3(1, 0, 0), up);
Show("奥へ2", orange, new Vector3(0, 0, 2), up);
Show("横の壁", orange, new Vector3(1, 2, 0), new Vector3(-1, 0, 0));
Show("裏を向く面", orange, floor, new Vector3(0, -1, 0));
Show("届かない床", orange, new Vector3(4, 0, 0), up);

static void ShowDirection(string name, Vector3 light, Vector3 surface) =>
    Console.WriteLine($"{name}\n {PointLight.GetDirection(light, surface)}");

static void ShowAttenuation(float distance, float range)
{
    float attenuation = PointLight.DistanceAttenuation(distance, range);
    Console.WriteLine(FormattableString.Invariant(
        $"距離{distance:F3} {attenuation:F3}"));
}

static void Show(string name, PointLight light, Vector3 surface,
    Vector3 normal) =>
    Console.WriteLine($"{name}\n {light.GetLight(surface, normal)}");

// Range は 0 より大きい値だけを使う
record PointLight(Vector3 Position, float Range, Vector3 Color)
{
    const float Smallest = 0.00001f; // 距離の二乗の下限

    // 面から光源へ向かう矢印。長さは 1。下限より近いと 1 より短い
    public static Vector3 GetDirection(Vector3 light, Vector3 surface)
    {
        Vector3 ray = light + surface * -1;
        float squared = MathF.Max(Vector3.Dot(ray, ray), Smallest);
        return ray * (1 / MathF.Sqrt(squared));
    }

    public static float DistanceAttenuation(float distance, float range)
    {
        float squared = MathF.Max(distance * distance, Smallest);
        float ratio = squared / (range * range);
        float fade = Math.Clamp(1 - ratio * ratio, 0, 1);
        return fade * fade / squared;
    }

    // 反射を掛ける前の、面に届く光
    public Vector3 GetLight(Vector3 surface, Vector3 normal)
    {
        Vector3 ray = Position + surface * -1;
        float distance = MathF.Sqrt(Vector3.Dot(ray, ray));
        float facing = Vector3.Dot(normal, GetDirection(Position, surface));
        return Color * (Math.Clamp(facing, 0, 1)
            * DistanceAttenuation(distance, Range));
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.X * scale, a.Y * scale, a.Z * scale);
    public static float Dot(Vector3 a, Vector3 b) =>
        a.X * b.X + a.Y * b.Y + a.Z * b.Z;

    public override string ToString() =>
        FormattableString.Invariant($"{X:F3} {Y:F3} {Z:F3}");
}
