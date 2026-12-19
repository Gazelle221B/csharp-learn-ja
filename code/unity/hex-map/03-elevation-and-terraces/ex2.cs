Show(0, 1, 1);
Show(1, 0, 0);
Show(1, 2, 1);
Show(0, 1, 2);
Show(2, 1, 0);
Show(4, 1, 2);
Show(0, 2, 3);
Show(4, 3, 1);
Show(2, 2, 2);
Show(3, 1, 1);
Show(2, 4, 0);

static void Show(int a, int b, int c)
{
    Print($"[{a} {b} {c}]");
    HexCell cellA = new HexCell { Name = "A", Elevation = a };
    HexCell cellB = new HexCell { Name = "B", Elevation = b };
    HexCell cellC = new HexCell { Name = "C", Elevation = c };

    // A、B、C は、角の周りを回る順に並んでいる
    HexCell bottom = cellA, left = cellB, right = cellC;
    if (b < a && b <= c)
    {
        bottom = cellB;
        left = cellC;
        right = cellA;
    }
    else if (c < a && c < b)
    {
        bottom = cellC;
        left = cellA;
        right = cellB;
    }
    Console.WriteLine($"下{bottom.Name} 左{left.Name} 右{right.Name}");
    TriangulateCorner(bottom, left, right);
}

static void TriangulateCorner(HexCell bottom, HexCell left, HexCell right)
{
    HexEdgeType leftEdge = HexMetrics.GetEdgeType(bottom, left);
    HexEdgeType rightEdge = HexMetrics.GetEdgeType(bottom, right);
    HexEdgeType topEdge = HexMetrics.GetEdgeType(left, right);

    int slopes = 0, cliffs = 0;
    foreach (HexEdgeType edge in new[] { leftEdge, rightEdge, topEdge })
    {
        if (edge == HexEdgeType.Slope) slopes++;
        if (edge == HexEdgeType.Cliff) cliffs++;
    }

    int triangles = 1;
    if (slopes > 0 && cliffs == 0) triangles = 1 + 4 * 2;
    if (slopes == 1 && cliffs > 0) triangles = 5 + 1;
    if (slopes == 2 && cliffs > 0) triangles = 5 + 5;
    Print($"面 {triangles}枚");
    if (slopes == 0 || cliffs == 0) return;

    // 境界点は、begin から end へ向かう崖の途中に置く
    HexCell begin = bottom, end = right;
    if (rightEdge == HexEdgeType.Slope)
    {
        end = left;
    }
    else if (leftEdge != HexEdgeType.Slope)
    {
        begin = left.Elevation > right.Elevation ? left : right;
        end = bottom;
    }
    float t = 0f;
    t = 1f / Math.Abs(end.Elevation - begin.Elevation);
    float y1 = begin.Elevation * HexMetrics.ElevationStep;
    float y2 = end.Elevation * HexMetrics.ElevationStep;
    Print($"境界 {begin.Name}から{end.Name}へ {t:F3}");
    Print($"高さ {y1 + (y2 - y1) * t:F2}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

enum HexEdgeType { Flat, Slope, Cliff }

static class HexMetrics
{
    public const float ElevationStep = 5f;

    public static HexEdgeType GetEdgeType(HexCell a, HexCell b)
    {
        int difference = Math.Abs(a.Elevation - b.Elevation);
        if (difference == 0) return HexEdgeType.Flat;
        return difference == 1 ? HexEdgeType.Slope : HexEdgeType.Cliff;
    }
}

class HexCell
{
    public string Name;
    public int Elevation;
}
