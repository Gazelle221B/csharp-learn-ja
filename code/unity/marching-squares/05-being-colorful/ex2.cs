// 隅 A と B が同じ色の、パターン 0012 のセル。X と Y は 0〜1
Show("候補が三つ", new VoxelCell(1, 0, 3),
    At(0.4f, 0.6f), At(0.5f, 0.5f), At(0.6f, 0.7f));
Show("候補が二つ", new VoxelCell(3, 2, 0),
    At(0.3f, 0.5f), None(), At(0.7f, 0.8f));
Show("候補なし", new VoxelCell(0, 2, 1), None(), None(), None());
Show("空きなし", new VoxelCell(1, 2, 3), None(), At(0.4f, 0.5f), None());

static FeaturePoint At(float x, float y) =>
    new FeaturePoint { x = x, y = y, exists = true };

static FeaturePoint None() => new FeaturePoint();

static void Show(string title, VoxelCell cell,
    FeaturePoint ew, FeaturePoint ne, FeaturePoint nw)
{
    Console.WriteLine($"[{title}]");
    FeaturePoint junction = cell.Junction(FeaturePoint.Average(ew, ne, nw));
    string mark = junction.exists ? "あり" : "なし";
    Console.WriteLine($"合流点 {junction} 印{mark}");
    cell.FillAB(junction);
    cell.FillC(junction);
    cell.FillD(junction);
    Console.WriteLine($"壁 {cell.wallCount} 本");
}

struct FeaturePoint
{
    public float x, y;
    public bool exists;

    public static FeaturePoint Average(
        FeaturePoint a, FeaturePoint b, FeaturePoint c)
    {
        FeaturePoint average = new FeaturePoint();
        int features = 0;
        foreach (FeaturePoint point in new[] { a, b, c })
        {
            if (!point.exists) continue;
            average.x += point.x;
            average.y += point.y;
            features++;
        }
        if (features == 0) return average;
        average.x /= features;
        average.y /= features;
        average.exists = true;
        return average;
    }

    public override string ToString() =>
        FormattableString.Invariant($"{x:F2} {y:F2}");
}

class VoxelCell
{
    // 左辺・右辺・上辺の交点
    static readonly FeaturePoint AC = new FeaturePoint { x = 0f, y = 0.45f };
    static readonly FeaturePoint BD = new FeaturePoint { x = 1f, y = 0.65f };
    static readonly FeaturePoint CD = new FeaturePoint { x = 0.56f, y = 1f };

    readonly int ab, c, d; // 隅の状態。0 は空き
    public int wallCount;

    public VoxelCell(int ab, int c, int d)
    {
        this.ab = ab;
        this.c = c;
        this.d = d;
    }

    public FeaturePoint Junction(FeaturePoint f)
    {
        if (f.exists) return f;
        f.x = (AC.x + BD.x + CD.x) / 3f;
        f.y = (AC.y + BD.y + CD.y) / 3f;
        f.exists = true;
        return f;
    }

    // 上は C と D に面する。左辺から来て、右辺へ出る
    public void FillAB(FeaturePoint f)
    {
        if (ab == 0) return;
        if (c == 0) AddHalfSection(ab, AC, f);
        if (d == 0) AddHalfSection(ab, f, BD);
    }

    // 右は D、下は A に面する。上辺から来て、左辺へ出る
    public void FillC(FeaturePoint f)
    {
        if (c == 0) return;
        if (d == 0) AddHalfSection(c, CD, f);
        if (ab == 0) AddHalfSection(c, f, AC);
    }

    // 下は B、左は C に面する。右辺から来て、上辺へ出る
    public void FillD(FeaturePoint f)
    {
        if (d == 0) return;
        if (ab == 0) AddHalfSection(d, BD, f);
        if (c == 0) AddHalfSection(d, f, CD);
    }

    void AddHalfSection(int color, FeaturePoint from, FeaturePoint to)
    {
        Console.WriteLine($"色{color} {from}→{to}");
        wallCount++;
    }
}
