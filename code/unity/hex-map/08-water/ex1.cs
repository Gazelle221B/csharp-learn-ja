foreach (var (elevation, waterLevel) in new[] { (1, 2), (2, 2), (3, 1) })
{
    HexCell cell = new HexCell(elevation, waterLevel);
    Print($"[標高{elevation} 水位{waterLevel}]");
    Print($"水没 {cell.IsUnderwater}");
    Print($"水面 {cell.WaterSurfaceY:F2}");
}

// 標高 1、水位 2 のセルから見た、東と北東と北西
HexCell lake = new HexCell(0, 2);
HexCell land = new HexCell(3, 0);
ShowShore("東が水、南東が陸", HexDirection.E, lake, land);
ShowShore("東が陸、南東が水", HexDirection.E, land, lake);
ShowShore("北東が水、東が陸", HexDirection.NE, lake, land);
ShowShore("北西が陸、北東も陸", HexDirection.NW, land, land);

foreach (float v in new[] { 0f, 0.25f, 1f, -0.2f, 1.4f })
    Print($"V {v:F2} 泡 {Water.GetFoamShore(v):F2}");

static void ShowShore(
    string name, HexDirection direction, HexCell neighbor, HexCell next)
{
    Vector3 center = new Vector3(0f, new HexCell(1, 2).WaterSurfaceY, 0f);
    Shore shore = new Shore(center, direction, neighbor, next);
    Console.WriteLine($"[{name}]");
    ShowPoint("向こう1", shore.Far1, shore.FarV);
    ShowPoint("向こう2", shore.Far2, shore.FarV);
    ShowPoint("三番目", shore.Third, shore.ThirdV);
}

static void ShowPoint(string name, Vector3 p, float v)
{
    Console.WriteLine(name);
    Print($" {Clean(p.x):F2} {p.y:F2} {Clean(p.z):F2} V{v:F0}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// 0 に負の符号が付いても、同じ 0 として表示する
static float Clean(float value) =>
    MathF.Abs(value) < 0.00001f ? 0f : value;

enum HexDirection { NE, E, SE, SW, W, NW }

static class HexDirectionExtensions
{
    public static HexDirection Opposite(this HexDirection direction) =>
        (int)direction < 3 ? direction + 3 : direction - 3;

    public static HexDirection Previous(this HexDirection direction) =>
        direction == HexDirection.NE ? HexDirection.NW : direction - 1;

    public static HexDirection Next(this HexDirection direction) =>
        direction == HexDirection.NW ? HexDirection.NE : direction + 1;
}

class HexCell
{
    public readonly int Elevation, WaterLevel;

    public HexCell(int elevation, int waterLevel)
    {
        Elevation = elevation;
        WaterLevel = waterLevel;
    }

    public bool IsUnderwater => WaterLevel > Elevation;

    public float WaterSurfaceY =>
        (WaterLevel - 0.5f) * HexMetrics.ElevationStep;
}

// 水の辺の向かい側にある二点と、角を埋める三番目の点
struct Shore
{
    public Vector3 Far1, Far2, Third;
    public float FarV, ThirdV;

    public Shore(Vector3 center, HexDirection direction,
        HexCell neighbor, HexCell next)
    {
        Far1 = Far2 = Third = center;
        FarV = ThirdV = 0f;
        Vector3 near1 = center + HexMetrics.GetFirstWaterCorner(direction);
        Vector3 near2 = center + HexMetrics.GetSecondWaterCorner(direction);
        // 隣の二つのセルの中心。高さは、こちらの水面にそろえてある
        Vector3 center2 = center + HexMetrics.GetNeighborOffset(direction);
        Vector3 center3 =
            center + HexMetrics.GetNeighborOffset(direction.Next());

        if (neighbor.IsUnderwater)
        {
            Vector3 bridge = HexMetrics.GetWaterBridge(direction);
            Far1 = near1 + bridge;
            Far2 = near2 + bridge;
        }
        else
        {
            HexDirection opposite = direction.Opposite();
            Far1 = center2 + HexMetrics.GetSecondSolidCorner(opposite);
            Far2 = center2 + HexMetrics.GetFirstSolidCorner(opposite);
            FarV = 1f;
        }

        // 三番目のセルでは、一つ前の方角の最初の角が、こちらを向く
        HexDirection previous = direction.Previous();
        Third = center3 + (next.IsUnderwater
            ? HexMetrics.GetFirstWaterCorner(previous)
            : HexMetrics.GetFirstSolidCorner(previous));
        ThirdV = next.IsUnderwater ? 0f : 1f;
    }
}

static class Water
{
    public static float GetFoamShore(float v)
    {
        return MathF.Sqrt(Math.Clamp(v, 0f, 1f)) * 0.9f;
    }
}

static class HexMetrics
{
    const float OuterRadius = 10f;
    const float InnerRadius = OuterRadius * 0.866025404f;
    const float SolidFactor = 0.8f;
    const float WaterFactor = 0.6f;
    public const float ElevationStep = 3f;

    // 真上から時計回りに並べ、最後に最初の角をもう一度置く
    static readonly Vector3[] corners =
    {
        new Vector3(0f, 0f, OuterRadius),
        new Vector3(InnerRadius, 0f, 0.5f * OuterRadius),
        new Vector3(InnerRadius, 0f, -0.5f * OuterRadius),
        new Vector3(0f, 0f, -OuterRadius),
        new Vector3(-InnerRadius, 0f, -0.5f * OuterRadius),
        new Vector3(-InnerRadius, 0f, 0.5f * OuterRadius),
        new Vector3(0f, 0f, OuterRadius)
    };

    public static Vector3 GetFirstSolidCorner(HexDirection direction) =>
        corners[(int)direction] * SolidFactor;

    public static Vector3 GetSecondSolidCorner(HexDirection direction) =>
        corners[(int)direction + 1] * SolidFactor;

    public static Vector3 GetFirstWaterCorner(HexDirection direction) =>
        corners[(int)direction] * WaterFactor;

    public static Vector3 GetSecondWaterCorner(HexDirection direction) =>
        corners[(int)direction + 1] * WaterFactor;

    public static Vector3 GetNeighborOffset(HexDirection direction) =>
        corners[(int)direction] + corners[(int)direction + 1];

    public static Vector3 GetWaterBridge(HexDirection direction) =>
        GetNeighborOffset(direction) * (1f - WaterFactor);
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

    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.x + b.x, a.y + b.y, a.z + b.z);

    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.x * scale, a.y * scale, a.z * scale);
}
