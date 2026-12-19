Blend simple = new Blend(0, 1, 0);
Blend normal = new Blend(0.25f, 2, 0);
Blend stone = new Blend(0.25f, 2, 0.5f);
Vector3 flat = new Vector3(0.5f, 0.5f, 0.5f);
Vector3 rightUp = new Vector3(0.6f, 0.8f, 0);
Vector3 three = new Vector3(0.48f, 0.6f, 0.64f);

Console.WriteLine("[面の向き]");
Show("真上", normal, new Vector3(0, 1, 0), flat);
Show("右上 差を広げない", simple, rightUp, flat);
Show("右上", normal, rightUp, flat);
Show("右上 8乗", normal with { BlendExponent = 8 }, rightUp, flat);
Show("左下", normal, new Vector3(-0.6f, -0.8f, 0), flat);
Show("下の手前", normal, new Vector3(0, -0.6f, -0.8f), flat);
Show("3つの間", normal, three, flat);
Show("少しだけ右", normal, new Vector3(0.2f, 0.4f, 0.894427f), flat);

Console.WriteLine("[高さ]");
Show("Xが高い", stone, three, new Vector3(1, 0.5f, 0.2f));
Show("Zが高い", stone, three, new Vector3(0.2f, 0.4f, 1));
Show("Xだけ高い 強さ0.99", stone with { HeightStrength = 0.99f }, three,
    new Vector3(1, 0.1f, 0));
Show("全部低い 強さ0.99", stone with { HeightStrength = 0.99f }, three,
    new Vector3(0, 0, 0));

Console.WriteLine("[境目]");
Print(new Vector3(0.9f, 0.1f, 0));
Print(new Vector3(0.11f, 0, 0.89f));

static void Show(string name, Blend blend, Vector3 normal, Vector3 heights)
{
    Console.WriteLine(name);
    Print(blend.GetWeights(normal, heights));
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(Vector3 w)
{
    string mixed = Blend.IsMixed(w) ? "混ざる" : "ほぼ1つ";
    Console.WriteLine(FormattableString.Invariant(
        $"{w.X:F3} {w.Y:F3} {w.Z:F3} {mixed}"));
}

record Blend(float BlendOffset, float BlendExponent, float HeightStrength)
{
    // component は法線の成分、height は同じ向きで読んだ高さ（0〜1）
    float GetOne(float component, float height)
    {
        float weight = MathF.Max(MathF.Abs(component) - BlendOffset, 0);
        weight *= 1 + (height - 1) * HeightStrength;
        return MathF.Pow(weight, BlendExponent);
    }

    // 法線の長さは 1
    public Vector3 GetWeights(Vector3 normal, Vector3 heights)
    {
        float x = GetOne(normal.X, heights.X);
        float y = GetOne(normal.Y, heights.Y);
        float z = GetOne(normal.Z, heights.Z);
        float sum = x + y + z;
        return new Vector3(x / sum, y / sum, z / sum);
    }

    public static bool IsMixed(Vector3 weights)
    {
        float largest =
            MathF.Max(weights.X, MathF.Max(weights.Y, weights.Z));
        return largest < 0.9f;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z);
