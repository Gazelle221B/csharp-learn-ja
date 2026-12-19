Console.WriteLine("[東だけに道]");
HexCell branch = new HexCell();
branch.Roads[(int)HexDirection.E] = true;
for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
{
    RoadWidth width = new RoadWidth(d, branch);
    Print($"{d}: {width.Left:F2} {width.Right:F2}");
}

HexCell end = new HexCell();
end.Rivers[(int)HexDirection.SE] = true;
end.Roads[(int)HexDirection.W] = true;
ShowCenter("SEで終わる川", end, HexDirection.W);

HexCell straight = new HexCell();
straight.Rivers[(int)HexDirection.NE] = true;
straight.Rivers[(int)HexDirection.SW] = true;
straight.Roads[(int)HexDirection.E] = true;
ShowCenter("NEからSWへの川", straight, HexDirection.E);
ShowCenter("同じ川", straight, HexDirection.SE);
ShowCenter("同じ川", straight, HexDirection.W);
ShowCenter("同じ川", straight, HexDirection.NW);
straight.Roads[(int)HexDirection.NW] = true;
ShowCenter("NWにも道", straight, HexDirection.W);
ShowCenter("NWにも道", straight, HexDirection.NW);

ShowPaint(0.55f, 0.5f, 0.6f);
ShowPaint(0.6f, 0.4f, 0f);
ShowPaint(0.5f, 0.2f, 1f);
ShowPaint(0.8f, 0.9f, 0.2f);

static void ShowCenter(string name, HexCell cell, HexDirection direction)
{
    RoadCenter c = new RoadCenter(direction, cell);
    Console.WriteLine($"[{name} {direction}]");
    if (!c.Visible)
    {
        Console.WriteLine("道の面なし");
        return;
    }
    Print($"道 {Clean(c.Road.x):F2} {Clean(c.Road.z):F2}");
    Print($"岸 {Clean(c.Bank.x):F2} {Clean(c.Bank.z):F2}");
}

static void ShowPaint(float u, float red, float green)
{
    Print($"[U {u:F2} 赤 {red:F1} 緑 {green:F1}]");
    float alpha = RoadPaint.GetAlpha(u, red);
    Print($"不透明 {alpha:F3}");
    Print($"明るさ {RoadPaint.GetBrightness(green):F2}");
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
    public bool[] Roads = new bool[6];
    public bool[] Rivers = new bool[6];

    public bool HasRoad(HexDirection direction) => Roads[(int)direction];
    public bool HasRiver(HexDirection direction) => Rivers[(int)direction];
}

// 中心から辺の両端へ、どこまで道を広げるか
struct RoadWidth
{
    public float Left, Right;

    public RoadWidth(HexDirection direction, HexCell cell)
    {
        // TODO: その辺の道と、前・次の辺の道から、左右の割合を決める
        Left = 0f;
        Right = 0f;
    }
}

// 道の中心と、岸を埋めるための中心。セルの中心は (0, 0, 0)
struct RoadCenter
{
    public bool Visible;
    public Vector3 Road, Bank;

    public RoadCenter(HexDirection direction, HexCell cell)
    {
        Visible = true;
        Road = Bank = new Vector3(0f, 0f, 0f);
        bool isStraight = false;
        HexDirection river = direction;
        for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
        {
            if (!cell.HasRiver(d)) continue;
            river = d;
            isStraight = cell.HasRiver(d.Opposite());
        }
        if (!isStraight)
        {
            // TODO: 川の反対側の辺へ、中央までの 1/3 だけ道を寄せる

            return;
        }

        bool previousHasRiver = cell.HasRiver(direction.Previous());
        // TODO: 同じ岸の、もう一つの方向を選ぶ
        HexDirection other = direction;
        Visible = cell.HasRoad(direction) || cell.HasRoad(other);

        // TODO: 川から離れた角へ、道は 0.5 倍、岸は 0.25 倍だけ寄せる

    }
}

static class RoadPaint
{
    public static float GetAlpha(float u, float red)
    {
        // TODO: 赤の値で U を変え、0.4 から 0.7 の間で濃くする
        return 0f;
    }

    public static float GetBrightness(float green)
    {
        // TODO: 緑 0 なら 1/4、緑 1 なら元の明るさにする
        return 0f;
    }

    static float SmoothStep(float from, float to, float value)
    {
        float t = Math.Clamp((value - from) / (to - from), 0f, 1f);
        return t * t * (3f - 2f * t);
    }
}

static class HexMetrics
{
    const float OuterRadius = 10f;
    const float InnerRadius = OuterRadius * 0.866025404f;
    const float SolidFactor = 0.8f;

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
}
