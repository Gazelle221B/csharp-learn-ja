ShowEdge(1, 1);
ShowEdge(1, 2);
ShowEdge(2, 1);
ShowEdge(0, 2);
ShowEdge(3, 0);

ShowTerrace("上り", new Vector3(2f, 0f, -3f), new Vector3(7f, 5f, 7f));
ShowTerrace("下り", new Vector3(-1f, 10f, 4f), new Vector3(3f, 5f, 1f));

static void ShowEdge(int elevation1, int elevation2)
{
    HexEdgeType type = HexMetrics.GetEdgeType(elevation1, elevation2);
    Print($"標高 {elevation1} と {elevation2}: {type}");
}

static void ShowTerrace(string name, Vector3 begin, Vector3 end)
{
    Console.WriteLine($"[{name}]");
    for (int step = 0; step <= HexMetrics.TerraceSteps; step++)
    {
        Vector3 p = HexMetrics.TerraceLerp(begin, end, step);
        // 赤 0.9 のセルから、赤 0.2 のセルへ渡る
        float red = HexMetrics.TerraceLerp(0.9f, 0.2f, step);
        Print($"{step}: {p.x:F2} {p.y:F2} {p.z:F2}");
        Print($"   赤 {red:F2}");
    }
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

enum HexEdgeType { Flat, Slope, Cliff }

static class HexMetrics
{
    public const int TerracesPerSlope = 2;
    public const int TerraceSteps = TerracesPerSlope * 2 + 1;
    public const float HorizontalTerraceStepSize = 1f / TerraceSteps;
    public const float VerticalTerraceStepSize =
        1f / (TerracesPerSlope + 1);

    public static HexEdgeType GetEdgeType(int elevation1, int elevation2)
    {
        if (elevation1 == elevation2) return HexEdgeType.Flat;
        int delta = elevation2 - elevation1;
        if (delta == 1 || delta == -1) return HexEdgeType.Slope;
        return HexEdgeType.Cliff;
    }

    public static Vector3 TerraceLerp(Vector3 a, Vector3 b, int step)
    {
        float h = step * HorizontalTerraceStepSize;
        a.x += (b.x - a.x) * h;
        a.z += (b.z - a.z) * h;
        float v = ((step + 1) / 2) * VerticalTerraceStepSize;
        a.y += (b.y - a.y) * v;
        return a;
    }

    public static float TerraceLerp(float a, float b, int step)
    {
        return a + (b - a) * (step * HorizontalTerraceStepSize);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct Vector3
{
    public float x, y, z;

    public Vector3(float x, float y, float z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }
}
