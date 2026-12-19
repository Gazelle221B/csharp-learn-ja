// 草地、砂地、岩の色を、明るさの数一つで表す
HexCell a = new HexCell(0.8f), b = new HexCell(0.6f), c = new HexCell(0.4f);
ShowAll("誰も見ていない");
a.IncreaseVisibility();
ShowAll("a を一体が見る");
a.IncreaseVisibility();
b.IncreaseVisibility();
ShowAll("a を二体、b を一体");
a.DecreaseVisibility();
ShowAll("a から一体が離れる");
a.DecreaseVisibility();
b.DecreaseVisibility();
ShowAll("a と b から離れる");
HexCell.EditMode = true;
ShowAll("編集をオンにする");
HexCell.EditMode = false;
ShowAll("編集をオフにする");
b.IncreaseVisibility();
ShowAll("b へ戻る");

void ShowAll(string name)
{
    Console.WriteLine($"[{name}]");
    foreach (HexCell cell in new[] { a, b, c })
    {
        var (r, g) = cell.Pixel;
        string mark = cell.IsExplored ? "知" : "未";
        Console.WriteLine($"{cell.VisibilityCount}人 {mark} R{r} G{g}");
    }
    // 三つのセルの配分。一つ目は、セル a の中心
    string ground = "地面", water = "水面";
    foreach (var (x, y, z) in new[]
        { (1f, 0f, 0f), (0.5f, 0.25f, 0.25f), (0.1f, 0.3f, 0.6f) })
    {
        float color = Shading.GetGround(a, b, c, x, y, z);
        float alpha = Shading.GetWaterAlpha(a, b, c, x, y, z);
        ground += FormattableString.Invariant($" {color:F2}");
        water += FormattableString.Invariant($" {alpha:F3}");
    }
    Console.WriteLine(ground);
    Console.WriteLine(water);
}

class HexCell
{
    public static bool EditMode;
    public readonly float Color;
    public int VisibilityCount;
    public bool IsExplored;
    // セルの画像に書いた R と G
    public (byte r, byte g) Pixel;

    public HexCell(float color) => Color = color;

    public void IncreaseVisibility()
    {
        VisibilityCount++;
        if (VisibilityCount == 1)
        {
            IsExplored = true;
            RefreshVisibility();
        }
    }

    public void DecreaseVisibility()
    {
        VisibilityCount--;
        if (VisibilityCount == 0) RefreshVisibility();
    }

    void RefreshVisibility()
    {
        Pixel.r = VisibilityCount > 0 ? (byte)255 : (byte)0;
        Pixel.g = IsExplored ? (byte)255 : (byte)0;
    }

    // 描くときに読む値。0 から 1
    public (float visibility, float exploration) Read()
    {
        if (EditMode) return (1, 1);
        return (Pixel.r / 255f, Pixel.g / 255f);
    }
}

static class Shading
{
    const float Background = 0.2f, WaterAlpha = 0.5f;

    // セル一つ分の、明るさを掛けた色
    static float GetLitColor(HexCell cell) =>
        cell.Color * (0.25f + 0.75f * cell.Read().visibility);

    static float GetExploration(HexCell a, HexCell b, HexCell c,
        float x, float y, float z) =>
        a.Read().exploration * x + b.Read().exploration * y +
        c.Read().exploration * z;

    public static float GetGround(HexCell a, HexCell b, HexCell c,
        float x, float y, float z)
    {
        float color = GetLitColor(a) * x + GetLitColor(b) * y +
            GetLitColor(c) * z;
        float exploration = GetExploration(a, b, c, x, y, z);
        return Background + (color - Background) * exploration;
    }

    // 1 なら下が見えず、0 なら下の地面だけが見える
    public static float GetWaterAlpha(HexCell a, HexCell b, HexCell c,
        float x, float y, float z)
    {
        float exploration = GetExploration(a, b, c, x, y, z);
        return WaterAlpha * exploration;
    }
}
