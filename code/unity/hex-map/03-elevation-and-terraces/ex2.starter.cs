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
    // TODO: 一番低いセルを bottom にし、回る順は変えずに残りを置く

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

    // TODO: 三つの辺の種類から、面の枚数を決める
    int triangles = 0;
    Print($"面 {triangles}枚");
    if (slopes == 0 || cliffs == 0) return;

    // 境界点は、begin から end へ向かう崖の途中に置く
    HexCell begin = bottom, end = right;
    // TODO: 斜面がどの辺にあるかで、begin と end を選ぶ

    float t = 0f;
    // TODO: begin から標高一つ分だけ進む割合を求める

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
