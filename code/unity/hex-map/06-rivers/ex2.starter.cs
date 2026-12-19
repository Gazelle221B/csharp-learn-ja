for (int elevation = 0; elevation <= 2; elevation++)
{
    float bed = HexMetrics.GetStreamBedY(elevation);
    float surface = HexMetrics.GetRiverSurfaceY(elevation);
    Print($"標高{elevation} 底 {bed:F2} 水面 {surface:F2}");
}

// 東の辺を通る川が、もう一方でどの辺を通るか
ShowCenter(HexDirection.W);
ShowCenter(HexDirection.SE);
ShowCenter(HexDirection.NE);
ShowCenter(HexDirection.SW);
ShowCenter(HexDirection.NW);

ShowUV("出口側", false);
ShowUV("入口側", true);

static void ShowCenter(HexDirection other)
{
    Vector3 center = new Vector3(0f, 0f, 0f);
    RiverCenter c = RiverCenter.Create(center, HexDirection.E, other);
    Console.WriteLine($"[E と {other}]");
    Print($"左 {Clean(c.Left.x):F2} {Clean(c.Left.z):F2}");
    Print($"右 {Clean(c.Right.x):F2} {Clean(c.Right.z):F2}");
}

static void ShowUV(string name, bool reversed)
{
    Console.WriteLine($"[{name}]");
    for (int i = 0; i < 3; i++)
    {
        RiverUV uv = new RiverUV(0.4f + 0.2f * i, reversed);
        Print($"U {uv.Left:F0} {uv.Right:F0}");
        Print($"V {Clean(uv.Near):F1} から {Clean(uv.Far):F1}");
    }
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

    public static HexDirection Next2(this HexDirection direction) =>
        direction.Next().Next();

    public static HexDirection Previous2(this HexDirection direction) =>
        direction.Previous().Previous();
}

struct RiverCenter
{
    public Vector3 Left, Right;

    // direction の辺を通る川の、中心側の左右の点を決める
    public static RiverCenter Create(
        Vector3 center, HexDirection direction, HexDirection other)
    {
        Vector3 v1 = center + HexMetrics.GetFirstSolidCorner(direction);
        Vector3 v5 = center + HexMetrics.GetSecondSolidCorner(direction);
        RiverCenter c = new RiverCenter { Left = center, Right = center };
        if (other == direction.Opposite())
        {
            // TODO: 直線。前と次の方角の角へ、それぞれ 0.25 進める

        }
        else if (other == direction.Next())
        {
            // TODO: 次の辺と共有する角へ、右の点だけを 2/3 進める

        }
        else if (other == direction.Previous())
        {
            // TODO: 前の辺と共有する角へ、左の点だけを 2/3 進める

        }
        else
        {
            // TODO: 緩い曲がり。内側の辺の中央へ、長さを補って進める

        }
        return c;
    }
}

// 四角い水面の、左右の U と、中心に近い側と遠い側の V
struct RiverUV
{
    public float Left, Right, Near, Far;

    public RiverUV(float v, bool reversed)
    {
        Left = 0f;
        Right = 1f;
        Near = v;
        Far = v;
        // TODO: V を 0.2 進める。入口側は U を入れ替え、V を戻す

    }
}

static class HexMetrics
{
    public const float OuterRadius = 10f;
    public const float InnerRadius = OuterRadius * 0.866025404f;
    public const float InnerToOuter = 1f / 0.866025404f;
    public const float SolidFactor = 0.8f;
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
        SolidFactor * corners[(int)direction];

    public static Vector3 GetSecondSolidCorner(HexDirection direction) =>
        SolidFactor * corners[(int)direction + 1];

    public static Vector3 GetSolidEdgeMiddle(HexDirection direction) =>
        0.5f * (GetFirstSolidCorner(direction)
            + GetSecondSolidCorner(direction));

    // TODO: 標高から 1.75 段引き、一段の高さを掛ける
    public static float GetStreamBedY(int elevation) => 0f;

    // TODO: 標高から 0.5 段引き、一段の高さを掛ける
    public static float GetRiverSurfaceY(int elevation) => 0f;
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

    public static Vector3 operator *(float scale, Vector3 a) =>
        new Vector3(a.x * scale, a.y * scale, a.z * scale);

    public static Vector3 Lerp(Vector3 a, Vector3 b, float t) =>
        new Vector3(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t,
            a.z + (b.z - a.z) * t);
}
