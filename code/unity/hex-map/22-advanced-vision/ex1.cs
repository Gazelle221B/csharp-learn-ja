HexCell a = new HexCell(0, 1), b = new HexCell(1, 0), c = new HexCell(2, 4);
HexCell[] cells = { a, b, c };
HexCellShaderData shaderData = new HexCellShaderData(cells);
Change("a が見える", a, true);
Advance(0.25f);
Change("a をもう一度、b も", a, true);
Change("", b, true);
Advance(0.5f);
// 明るくなる途中で、視界から外れる
Change("a が見えなくなる", a, false);
Advance(0.5f);
Advance(0.001f);
Advance(0);
Change("c が見える", c, true);
Advance(0.125f);
Change("c が外れる", c, false);
Advance(0.25f);
Advance(1.5f);
Change("a と c が見える", a, true);
Change("", c, true);
Advance(1);

Console.WriteLine("[すぐに切り替える]");
shaderData.ImmediateMode = true;
b.IsVisible = false;
shaderData.RefreshVisibility(b);
Show();
shaderData.ImmediateMode = false;
Change("b が見える", b, true);
Advance(0.1f);

// 読み込んだ直後の地図。左から、見える、前に見ただけ、未探索
cells = new[] { new HexCell(0, 1), new HexCell(1, 0), new HexCell(2, 4) };
shaderData = new HexCellShaderData(cells) { ImmediateMode = true };
cells[0].IsVisible = true;
cells[0].IsExplored = cells[1].IsExplored = true;
foreach (HexCell cell in cells) shaderData.RefreshVisibility(cell);
Console.WriteLine("[新しい地図をすぐに]");
Show();

void Change(string name, HexCell cell, bool visible)
{
    cell.IsVisible = visible;
    if (visible) cell.IsExplored = true;
    shaderData.RefreshVisibility(cell);
    if (name == "") Show();
    else Console.WriteLine($"[{name}]");
}

void Advance(float seconds)
{
    Console.WriteLine(FormattableString.Invariant($"[{seconds}秒進む]"));
    shaderData.AdvanceTransitions(seconds);
    Show();
}

void Show()
{
    foreach (HexCell cell in cells)
    {
        Color32 p = shaderData.GetData(cell.Index);
        Console.WriteLine($"{p.R} {p.G} {p.B} {p.A}");
    }
    Console.WriteLine($"変化中 {shaderData.TransitioningCount}");
}

class HexCell
{
    public readonly int Index, TerrainTypeIndex;
    public bool IsVisible, IsExplored;

    public HexCell(int index, int terrain)
    {
        Index = index;
        TerrainTypeIndex = terrain;
    }
}

class HexCellShaderData
{
    readonly Color32[] data;
    // 明るさが変わっている途中のセル
    readonly List<HexCell> transitioningCells = new List<HexCell>();
    public bool ImmediateMode;
    public int TransitioningCount => transitioningCells.Count;

    public HexCellShaderData(HexCell[] cells)
    {
        data = new Color32[cells.Length];
        foreach (HexCell cell in cells)
            data[cell.Index].A = (byte)cell.TerrainTypeIndex;
    }

    public Color32 GetData(int index) => data[index];

    public void RefreshVisibility(HexCell cell)
    {
        if (ImmediateMode)
        {
            data[cell.Index].R = cell.IsVisible ? (byte)255 : (byte)0;
            data[cell.Index].G = cell.IsExplored ? (byte)255 : (byte)0;
            data[cell.Index].B = 0;
            return;
        }
        if (data[cell.Index].B == 255) return;
        data[cell.Index].B = 255;
        transitioningCells.Add(cell);
    }

    public void AdvanceTransitions(float seconds)
    {
        int delta = seconds >= 1 ? 255 : Math.Max(1, (int)(seconds * 255));
        for (int i = 0; i < transitioningCells.Count; i++)
        {
            HexCell cell = transitioningCells[i];
            Color32 value = data[cell.Index];
            int red = cell.IsVisible ? 255 : 0;
            int green = cell.IsExplored ? 255 : 0;
            value.R = (byte)MoveTowards(value.R, red, delta);
            value.G = (byte)MoveTowards(value.G, green, delta);
            if (value.R == red && value.G == green)
            {
                value.B = 0;
                transitioningCells[i] = transitioningCells[^1];
                transitioningCells.RemoveAt(transitioningCells.Count - 1);
                // 今の位置へ移したセルを、次に調べる
                i--;
            }
            data[cell.Index] = value;
        }
    }

    // 目標を通り過ぎないように、delta だけ近づける
    static int MoveTowards(int current, int target, int delta)
    {
        if (current < target) return Math.Min(current + delta, target);
        return Math.Max(current - delta, target);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct Color32
{
    public byte R, G, B, A;
}
