Show(4, 2, 2);
Show(5, 3, 1);
Show(2, 1, 0);
Show(0, 0, 2);
Show(9, 4, 2);

static void Show(int column, int row, int brushSize)
{
    HexGrid grid = new HexGrid(10, 5);
    HexCoordinates center = new HexCoordinates(column - row / 2, row);
    EditCells(grid, center, brushSize);

    Print($"[列 {column} 行 {row} 半径 {brushSize}]");
    int painted = 0;
    for (int z = grid.Height - 1; z >= 0; z--)
    {
        // 奇数行は、半マス右へずらして表示する
        string line = z % 2 == 0 ? "" : " ";
        for (int x = 0; x < grid.Width; x++)
        {
            int count = grid.Cells[x + z * grid.Width].PaintCount;
            line += count == 0 ? " ." : " " + count;
            if (count > 0) painted++;
        }
        Console.WriteLine(line);
    }
    Print($"塗ったセル {painted}");
}

static void EditCells(HexGrid grid, HexCoordinates center, int brushSize)
{
    int centerX = center.X, centerZ = center.Z;
    // TODO: 一番下の行から中央の行まで、X の右端をそろえて塗る

    // TODO: 一番上の行から中央の手前まで、X の左端をそろえて塗る

}

static void EditCell(HexCell cell)
{
    if (cell != null) cell.PaintCount++;
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

struct HexCoordinates
{
    public int X, Z;

    public HexCoordinates(int x, int z)
    {
        X = x;
        Z = z;
    }
}

class HexCell
{
    public int PaintCount;
}

class HexGrid
{
    public int Width, Height;
    public HexCell[] Cells;

    public HexGrid(int width, int height)
    {
        Width = width;
        Height = height;
        Cells = new HexCell[width * height];
        for (int i = 0; i < Cells.Length; i++) Cells[i] = new HexCell();
    }

    public HexCell GetCell(HexCoordinates coordinates)
    {
        // TODO: 行と列へ戻す。地図の外なら null を返す
        return Cells[0];
    }
}
