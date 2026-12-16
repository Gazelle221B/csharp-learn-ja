// GPU の代わりに、2 × 2 グループの 16 × 16 スレッドを順に動かします。
// GPU では動く順番が決まっていないので、ここでは縦の列ごとに進めます。
for (int x = 0; x < 16; x++)
{
    for (int y = 0; y < 16; y++)
    {
        FunctionLibraryGPU.WaveKernel(x, y);
    }
}

foreach (int index in new[] { 0, 1, 10, 99 })
{
    Vector3 p = FunctionLibraryGPU.positions[index];
    Console.WriteLine($"{index} 番の位置");
    Console.WriteLine(FormattableString.Invariant(
        $"({p.x:F2}, {p.y:F2}, {p.z:F2})"));
}

static class FunctionLibraryGPU
{
    public const int resolution = 10;
    public const float step = 2f / resolution;
    public const float time = 0.25f;

    public static Vector3[] positions = new Vector3[resolution * resolution];

    // x と y は、SV_DispatchThreadID の id.x と id.y に当たります。
    public static void WaveKernel(int x, int y)
    {
        // 16 × 16 のうち、担当する点があるのは 10 × 10 だけ
        if (x < resolution && y < resolution)
        {
            float u = (x + 0.5f) * step - 1f;
            float v = (y + 0.5f) * step - 1f;
            // 1 行に resolution 個ずつ並ぶので、y には resolution を掛ける
            positions[x + y * resolution] = Wave(u, v, time);
        }
    }

    public static Vector3 Wave(float u, float v, float t)
    {
        Vector3 p;
        p.x = u;
        p.y = MathF.Sin(MathF.PI * (u + v + t));
        p.z = v;
        return p;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct Vector3
{
    public float x, y, z;
}
