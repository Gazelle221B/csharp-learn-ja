// 10 列の地図。列 3、行 1 と、その右隣、その左奥
HexCellShaderData shaderData = new HexCellShaderData(10, 10);
HexCell a = new HexCell(shaderData, 3, 1, 3);
HexCell b = new HexCell(shaderData, 4, 1, 1);
HexCell c = new HexCell(shaderData, 3, 2, 4);
foreach (HexCell cell in new[] { a, b, c })
{
    var (u, v) = shaderData.GetTexelCenter(cell.Index);
    Print($"番号{cell.Index} UV {u:F3},{v:F3}");
}
// 列と行の数が違う地図。列 7、行 4 と、四隅の二つ
HexCellShaderData wide = new HexCellShaderData(20, 15);
foreach (var (column, row) in new[] { (7, 4), (0, 0), (19, 14) })
{
    HexCell cell = new HexCell(wide, column, row, 0);
    var (u, v) = wide.GetTexelCenter(cell.Index);
    Print($"番号{cell.Index} UV {u:F3},{v:F3}");
}

ShowCell("はじめ", a);
a.IncreaseVisibility();
ShowCell("一体が来る", a);
a.IncreaseVisibility();
ShowCell("もう一体", a);
ShowLight();
a.DecreaseVisibility();
ShowCell("一体が離れる", a);
a.TerrainTypeIndex = 2;
ShowCell("地形を変える", a);
a.DecreaseVisibility();
ShowCell("誰もいない", a);
try
{
    a.DecreaseVisibility();
}
catch (InvalidOperationException)
{
    Console.WriteLine("これ以上は減らせない");
}
ShowCell("減らした後", a);

b.IncreaseVisibility();
ShowLight();
c.IncreaseVisibility();
ShowLight();
a.IncreaseVisibility();
ShowLight();

void ShowCell(string name, HexCell cell)
{
    Color32 pixel = shaderData.GetData(cell.Index);
    Console.WriteLine($"[{name}]");
    Print($"人数{cell.VisibilityCount} {cell.IsVisible} 書込{shaderData.Writes}");
    Print($"R{pixel.R} A{pixel.A}");
}

// 三つのセルの配分を変えながら、水面の明るさを求める
void ShowLight()
{
    string seen = "";
    foreach (HexCell cell in new[] { a, b, c })
        seen += cell.IsVisible ? "見" : "暗";
    string line = $"[{seen}]";
    foreach (var (x, y, z) in new[]
        { (0.5f, 0.25f, 0.25f), (0.1f, 0.3f, 0.6f) })
    {
        float light = shaderData.GetBrightness(
            a.Index, b.Index, c.Index, x, y, z);
        line += FormattableString.Invariant($" {light:F4}");
    }
    Console.WriteLine(line);
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

class HexCell
{
    readonly HexCellShaderData shaderData;
    int terrainTypeIndex;
    public readonly int Index;
    // このセルを見ている駒の数
    public int VisibilityCount;
    public bool IsVisible => VisibilityCount > 0;

    public HexCell(HexCellShaderData shaderData, int column, int row,
        int terrain)
    {
        this.shaderData = shaderData;
        Index = shaderData.GetIndex(column, row);
        terrainTypeIndex = terrain;
        shaderData.RefreshTerrain(this);
    }

    public int TerrainTypeIndex
    {
        get => terrainTypeIndex;
        set
        {
            terrainTypeIndex = value;
            shaderData.RefreshTerrain(this);
        }
    }

    public void IncreaseVisibility()
    {
        VisibilityCount++;
        if (VisibilityCount == 1) shaderData.RefreshVisibility(this);
    }

    public void DecreaseVisibility()
    {
        if (VisibilityCount == 0)
            throw new InvalidOperationException("増やした回数より多く減らせません");
        VisibilityCount--;
        if (VisibilityCount == 0) shaderData.RefreshVisibility(this);
    }
}

class HexCellShaderData
{
    readonly int width, height;
    // 一つのセルを、一つの画素に写す
    readonly Color32[] data;
    public int Writes;

    public HexCellShaderData(int width, int height)
    {
        this.width = width;
        this.height = height;
        data = new Color32[width * height];
    }

    public Color32 GetData(int index) => data[index];

    public int GetIndex(int column, int row) => row * width + column;

    public void RefreshTerrain(HexCell cell)
    {
        data[cell.Index].A = (byte)cell.TerrainTypeIndex;
    }

    public void RefreshVisibility(HexCell cell)
    {
        Writes++;
        data[cell.Index].R = cell.IsVisible ? (byte)255 : (byte)0;
    }

    // 番号から、画像の中で読む場所を 0 から 1 で求める
    public (float u, float v) GetTexelCenter(int index)
    {
        int column = index % width, row = index / width;
        return ((column + 0.5f) / width, (row + 0.5f) / height);
    }

    // 三つのセルの見え方を、配分 x、y、z で混ぜて明るさにする
    public float GetBrightness(int i, int j, int k, float x, float y, float z)
    {
        float r0 = data[i].R / 255f;
        float r1 = data[j].R / 255f;
        float r2 = data[k].R / 255f;
        float visibility = r0 * x + r1 * y + r2 * z;
        return 0.25f + (1 - 0.25f) * visibility;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct Color32
{
    public byte R, G, B, A;
}
