Vector3 up = new Vector3(0, 1, 0);
Vector3 position = new Vector3(2, 3, -1);

ShowBias("真上の光", 20, 2048, 1, 1, up, up);
ShowBias("床から30度", 20, 1024, 1, 1, up, new Vector3(0.866f, 0.5f, 0));
ShowBias("Normal だけ", 20, 1024, 0, 2, up, new Vector3(0.8f, 0.6f, 0));
ShowBias("裏から当たる", 40, 1024, 0.5f, 1, up, new Vector3(0, -0.6f, 0.8f));

Console.WriteLine("[カスケード]");
ShowCascades(new[] { 10f, 40 }, 0, 9.5f, 10, 39, 40);
ShowCascades(new[] { 2.5f, 8, 18, 40 }, 2, 2.5f, 12, 18, 41);

Console.WriteLine("[ふちをぼかす]");
// 左の 3 列に、手前の箱の深さ 4 がある。床の深さは 7
float[,] depths =
{
    { 4, 4, 4, 7, 7, 7 },
    { 4, 4, 4, 7, 7, 7 },
    { 4, 4, 4, 4, 7, 7 },
    { 4, 4, 4, 4, 7, 7 }
};
foreach (int row in new[] { 1, 2 })
    Print($"{Soft(2, row)} {Soft(3, row)} {Soft(4, row)}");
Print($"箱の上 {Shadows.SoftShadow(depths, 2, 1, 4):F4}");

string Soft(int x, int y) => FormattableString.Invariant(
    $"{Shadows.SoftShadow(depths, x, y, 7):F4}");

void ShowBias(string name, float width, int resolution, float depthBias,
    float normalBias, Vector3 normal, Vector3 toLight)
{
    float texel = Shadows.GetTexelSize(width, resolution);
    Vector3 moved = Shadows.ApplyShadowBias(
        position, normal, toLight, depthBias, normalBias, texel);
    Console.WriteLine($"[{name}]");
    Print($"1画素 {texel:F4}");
    // 見やすいように、cm で表示する
    Print($"ずれ {(moved - position) * 100}");
}

static void ShowCascades(float[] splits, params float[] distances)
{
    foreach (float distance in distances)
    {
        int index = Shadows.GetCascade(splits, distance);
        string name = index < 0 ? "影なし" : $"{index}番";
        Print($"{splits.Length}枚 {distance}m {name}");
    }
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class Shadows
{
    // 影の画像の 1 画素が受け持つ大きさ
    public static float GetTexelSize(float width, int resolution)
    {
        return width / resolution;
    }

    public static Vector3 ApplyShadowBias(Vector3 position, Vector3 normal,
        Vector3 toLight, float depthBias, float normalBias, float texel)
    {
        float grazing = 1 - Math.Clamp(Vector3.Dot(normal, toLight), 0, 1);
        return position - toLight * (depthBias * texel)
            - normal * (normalBias * texel * grazing);
    }

    // splits は、内側から順に並べた範囲の境目
    public static int GetCascade(float[] splits, float distance)
    {
        for (int i = 0; i < splits.Length; i++)
            if (distance < splits[i]) return i;
        return -1;
    }

    // column と row の周りの 3×3 画素は、いつも画像の中にある
    public static float SoftShadow(float[,] depths, int column, int row,
        float depth)
    {
        float light = 0;
        for (int y = -1; y <= 1; y++)
        {
            for (int x = -1; x <= 1; x++)
            {
                int weight = (2 - Math.Abs(x)) * (2 - Math.Abs(y));
                if (depth <= depths[row + y, column + x]) light += weight;
            }
        }
        return light / 16;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator -(Vector3 a, Vector3 b) =>
        new Vector3(a.X - b.X, a.Y - b.Y, a.Z - b.Z);
    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.X * scale, a.Y * scale, a.Z * scale);

    public static float Dot(Vector3 a, Vector3 b) =>
        a.X * b.X + a.Y * b.Y + a.Z * b.Z;

    public override string ToString() =>
        FormattableString.Invariant($"{X + 0:F2},{Y + 0:F2},{Z + 0:F2}");
}
