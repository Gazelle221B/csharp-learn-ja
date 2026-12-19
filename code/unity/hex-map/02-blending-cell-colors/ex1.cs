HexDirection[] directions =
{
    HexDirection.NE, HexDirection.E, HexDirection.SE,
    HexDirection.SW, HexDirection.W, HexDirection.NW
};

foreach (HexDirection direction in directions)
    Console.WriteLine($"{direction} の反対 {direction.Opposite()}");

ShowGrid(3, 4);
ShowGrid(1, 3);

void ShowGrid(int width, int height)
{
    Print($"[{width}列 {height}行]");
    foreach (HexCell cell in CreateCells(width, height))
    {
        string line = "";
        foreach (HexDirection direction in directions)
        {
            HexCell neighbor = cell.GetNeighbor(direction);
            line += neighbor == null ? " -" : " " + neighbor.Index;
        }
        Print($"{cell.Index}:{line}");
    }
}

// 下の行から、左のセルから順に作る
static HexCell[] CreateCells(int width, int height)
{
    HexCell[] cells = new HexCell[width * height];
    for (int row = 0, i = 0; row < height; row++)
    {
        for (int column = 0; column < width; column++, i++)
        {
            HexCell cell = cells[i] = new HexCell { Index = i };
            if (column > 0) cell.SetNeighbor(HexDirection.W, cells[i - 1]);
            if (row == 0) continue;
            if (row % 2 == 0)
            {
                cell.SetNeighbor(HexDirection.SE, cells[i - width]);
                if (column > 0)
                    cell.SetNeighbor(HexDirection.SW, cells[i - width - 1]);
            }
            else
            {
                cell.SetNeighbor(HexDirection.SW, cells[i - width]);
                if (column < width - 1)
                    cell.SetNeighbor(HexDirection.SE, cells[i - width + 1]);
            }
        }
    }
    return cells;
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// 真上のすぐ右から、時計回りに並べる
enum HexDirection { NE, E, SE, SW, W, NW }

static class HexDirectionExtensions
{
    public static HexDirection Opposite(this HexDirection direction) =>
        (int)direction < 3 ? direction + 3 : direction - 3;
}

class HexCell
{
    public int Index;
    readonly HexCell[] neighbors = new HexCell[6];

    public HexCell GetNeighbor(HexDirection direction) =>
        neighbors[(int)direction];

    public void SetNeighbor(HexDirection direction, HexCell cell)
    {
        neighbors[(int)direction] = cell;
        cell.neighbors[(int)direction.Opposite()] = this;
    }
}
