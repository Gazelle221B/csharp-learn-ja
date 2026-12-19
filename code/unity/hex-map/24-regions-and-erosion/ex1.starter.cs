RegionMap map = new RegionMap(40, 30);
Show("分けない", 1);
Show("左右に分ける", 2, true);
Show("手前と奥に分ける", 2, false);
Show("三つに分ける", 3);
Show("四つに分ける", 4);

map = new RegionMap(20, 15);
Show("分けない", 1);
Show("左右に分ける", 2, true);
Show("手前と奥に分ける", 2, false);
Show("三つに分ける", 3);
Show("四つに分ける", 4);
map = new RegionMap(10, 5);
Show("分けない", 1);
Show("四つに分ける", 4);

void Show(string name, int regionCount, bool splitColumns = false)
{
    List<MapRegion> regions = map.CreateRegions(regionCount, splitColumns);
    Console.WriteLine($"[{map.Width}x{map.Height} {name}]");
    foreach (MapRegion r in regions)
    {
        int count = (r.XMax - r.XMin) * (r.ZMax - r.ZMin);
        Print($"x{r.XMin}-{r.XMax} z{r.ZMin}-{r.ZMax} {count}個");
    }
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// XMin 以上、XMax 未満の列。行も同じ
record struct MapRegion(int XMin, int XMax, int ZMin, int ZMax);

class RegionMap
{
    // 盤の端から空ける幅と、領域の境目から両側へ空ける幅
    const int MapBorder = 5, RegionBorder = 5;
    public readonly int Width, Height;
    readonly List<MapRegion> regions = new List<MapRegion>();

    public RegionMap(int width, int height)
    {
        Width = width;
        Height = height;
    }

    public List<MapRegion> CreateRegions(int regionCount, bool splitColumns)
    {
        regions.Clear();
        int left = MapBorder, right = Width - MapBorder;
        int front = MapBorder, back = Height - MapBorder;
        switch (regionCount)
        {
            case 2:
                // TODO: splitColumns なら列を、違えば行を、半分の所で分ける

                break;
            case 3:
                // TODO: 列を三つに分け、左から順に加える

                break;
            case 4:
                // TODO: 左手前、右手前、右奥、左奥の順に加える

                break;
            default:
                Add(left, right, front, back);
                break;
        }
        return regions;
    }

    // 狭い盤でも、どの領域にも一つはセルが残るようにする
    void Add(int xMin, int xMax, int zMin, int zMax)
    {
        // TODO: 始まりを盤の中へ収め、終わりは始まりより 1 以上先にする

        regions.Add(new MapRegion(xMin, xMax, zMin, zMax));
    }
}
