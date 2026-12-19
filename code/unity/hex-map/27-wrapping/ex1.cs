// 5 列 4 行。番号は左手前から右へ進む
HexGrid wrapped = new HexGrid(5, 4, true), flat = new HexGrid(5, 4, false);
Show("東西をつなぐ", wrapped);
Show("つながない", flat);

Console.WriteLine("[列,行 つなぐ つながない]");
foreach (var (column, row) in new[]
    { (2, 1), (-1, 2), (5, 2), (-5, 1), (-6, 1), (12, 3), (2, -1), (7, 4) })
{
    string first = wrapped.GetCell(column, row)?.Index.ToString() ?? "なし";
    string second = flat.GetCell(column, row)?.Index.ToString() ?? "なし";
    Console.WriteLine(FormattableString.Invariant(
        $"{column},{row} {first} {second}"));
}

// 左端と右端のセルから、NE、E、SE、SW、W、NW の隣を順に並べる
void Show(string name, HexGrid grid)
{
    Console.WriteLine($"[{name}]");
    foreach (HexCell cell in grid.Cells)
    {
        if (cell.Column != 0 && cell.Column != 4) continue;
        string line = $"{cell.Index}:";
        foreach (HexCell neighbor in cell.Neighbors)
            line += " " + (neighbor == null ? "-" : neighbor.Index);
        Console.WriteLine(line);
    }
}

enum HexDirection { NE, E, SE, SW, W, NW }

class HexCell
{
    public int Index, Column;
    public readonly HexCell[] Neighbors = new HexCell[6];

    // 相手の側にも、逆の方角で自分を記録する
    public void SetNeighbor(HexDirection direction, HexCell cell)
    {
        Neighbors[(int)direction] = cell;
        cell.Neighbors[((int)direction + 3) % 6] = this;
    }
}

class HexGrid
{
    readonly int width, height;
    readonly bool wrapping;
    public readonly HexCell[] Cells;

    public HexGrid(int width, int height, bool wrapping)
    {
        this.width = width;
        this.height = height;
        this.wrapping = wrapping;
        Cells = new HexCell[width * height];
        for (int i = 0; i < Cells.Length; i++)
            CreateCell(i % width, i / width, i);
    }

    // セルは番号の順に作る。西と手前の隣は、もうできている
    void CreateCell(int column, int row, int i)
    {
        HexCell cell = Cells[i] = new HexCell { Index = i, Column = column };
        if (column > 0) cell.SetNeighbor(HexDirection.W, Cells[i - 1]);
        if (wrapping && column == width - 1)
        {
            cell.SetNeighbor(HexDirection.E, Cells[i - column]);
        }
        if (row == 0) return;
        if (row % 2 == 0)
        {
            cell.SetNeighbor(HexDirection.SE, Cells[i - width]);
            if (column > 0)
                cell.SetNeighbor(HexDirection.SW, Cells[i - width - 1]);
            else if (wrapping)
            {
                cell.SetNeighbor(HexDirection.SW, Cells[i - 1]);
            }
        }
        else
        {
            cell.SetNeighbor(HexDirection.SW, Cells[i - width]);
            if (column < width - 1)
                cell.SetNeighbor(HexDirection.SE, Cells[i - width + 1]);
            else if (wrapping)
            {
                cell.SetNeighbor(HexDirection.SE, Cells[i - width * 2 + 1]);
            }
        }
    }

    // 盤の外なら null
    public HexCell GetCell(int column, int row)
    {
        if (row < 0 || row >= height) return null;
        if (wrapping)
        {
            column %= width;
            if (column < 0) column += width;
        }
        if (column < 0 || column >= width) return null;
        return Cells[column + row * width];
    }
}
