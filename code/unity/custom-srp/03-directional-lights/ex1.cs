Vector3 up = new Vector3(0, 1, 0);
Vector3 slope = new Vector3(0.48f, 0.6f, 0.64f);

Console.WriteLine("[光の量]");
ShowFactor("0度", up, up);
ShowFactor("60度", up, new Vector3(0.866025f, 0.5f, 0));
ShowFactor("90度", up, new Vector3(1, 0, 0));
ShowFactor("120度", up, new Vector3(0.866025f, -0.5f, 0));
ShowFactor("ななめ", slope, new Vector3(-0.36f, 0.48f, 0.8f));
ShowFactor("短い法線", new Vector3(0, 0.5f, 0), up);
ShowFactor("長い矢印", up, new Vector3(0, 1.6f, 1.2f));

Console.WriteLine("[伸ばした面の法線]");
ShowNormal("そのまま", slope, new Vector3(1, 1, 1));
ShowNormal("縦2倍", new Vector3(0.6f, 0.8f, 0), new Vector3(1, 2, 1));
ShowNormal("全部違う", slope, new Vector3(2, 4, 0.5f));

// 光の正面（Forward）は、光が進む向き
Light red = new Light("Directional", new Vector3(0, -1, 0),
    new Vector3(1, 0, 0));
Light green = red with { FinalColor = new Vector3(0, 1, 0) };
Light blue = red with { FinalColor = new Vector3(0, 0, 1) };
Light side = new Light("Directional", new Vector3(0.6f, -0.8f, 0),
    new Vector3(0.2f, 0.4f, 1));
Light back = blue with { Forward = new Vector3(0, 1, 0) };
Light lamp = new Light("Point", new Vector3(0, -1, 0), new Vector3(5, 5, 5));

Console.WriteLine("[光を足す]");
ShowSum("なし");
ShowSum("赤と緑", red, green);
ShowSum("横からの光", side);
ShowSum("裏からの青", red, back);
ShowSum("電球は別", lamp, red);
ShowSum("四つ", red, green, lamp, side, red);
ShowSum("五つ目の青", red, green, lamp, side, red, blue);

void ShowSum(string name, params Light[] lights) =>
    Console.WriteLine($"{name}\n {Lighting.AddLights(lights, up)}");

static void ShowFactor(string name, Vector3 normal, Vector3 towardLight) =>
    Console.WriteLine(FormattableString.Invariant(
        $"{name} {Lighting.DiffuseFactor(normal, towardLight):F3}"));

static void ShowNormal(string name, Vector3 normal, Vector3 scale)
{
    Vector3 result = Lighting.TransformNormal(normal, scale).Normalize();
    Console.WriteLine($"{name}\n {result}");
}

// FinalColor は、色に強さを掛けた値
record Light(string Type, Vector3 Forward, Vector3 FinalColor);

static class Lighting
{
    const int MaxDirectionalLights = 4;

    public static float Dot(Vector3 a, Vector3 b)
    {
        return a.X * b.X + a.Y * b.Y + a.Z * b.Z;
    }

    public static float DiffuseFactor(Vector3 normal, Vector3 towardLight)
    {
        float dot = Dot(normal.Normalize(), towardLight.Normalize());
        return Math.Clamp(dot, 0, 1);
    }

    // scale は、物を右・上・奥へ伸ばす倍率。長さは後でそろえる
    public static Vector3 TransformNormal(Vector3 normal, Vector3 scale)
    {
        return new Vector3(normal.X / scale.X, normal.Y / scale.Y,
            normal.Z / scale.Z);
    }

    // 反射を掛ける前の、面に届く光の合計
    public static Vector3 AddLights(Light[] lights, Vector3 normal)
    {
        Vector3 sum = new Vector3(0, 0, 0);
        int count = 0;
        foreach (Light light in lights)
        {
            if (light.Type != "Directional") continue;
            if (count == MaxDirectionalLights) break;
            count++;
            Vector3 towardLight = light.Forward * -1;
            sum += light.FinalColor * DiffuseFactor(normal, towardLight);
        }
        return sum;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.X * scale, a.Y * scale, a.Z * scale);

    // 向きを変えずに、長さを 1 にする
    public Vector3 Normalize() =>
        this * (1 / MathF.Sqrt(X * X + Y * Y + Z * Z));

    public override string ToString() =>
        FormattableString.Invariant($"{X:F3} {Y:F3} {Z:F3}");
}
