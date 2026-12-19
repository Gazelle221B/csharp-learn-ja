HexCell[] cells = CreateCells();
cells[8].Elevation = 2;

Run("3から東", () => cells[3].SetOutgoingRiver(HexDirection.E));
Run("4から東", () => cells[4].SetOutgoingRiver(HexDirection.E));
Run("もう一度", () => cells[4].SetOutgoingRiver(HexDirection.E));
Run("4から北東(上り)", () => cells[4].SetOutgoingRiver(HexDirection.NE));
Run("4から南東", () => cells[4].SetOutgoingRiver(HexDirection.SE));
Run("8から南西", () => cells[8].SetOutgoingRiver(HexDirection.SW));
Run("8の標高を1", () => cells[8].SetElevation(1));
Run("4から北東", () => cells[4].SetOutgoingRiver(HexDirection.NE));
Run("5から東(地図の外)", () => cells[5].SetOutgoingRiver(HexDirection.E));
Run("8の標高を0", () => cells[8].SetElevation(0));
Run("8の標高を1へ戻す", () => cells[8].SetElevation(1));
Run("8の標高を3", () => cells[8].SetElevation(3));
Run("0から東", () => cells[0].SetOutgoingRiver(HexDirection.E));
Run("0の標高を0", () => cells[0].SetElevation(0));

void Run(string name, Action action)
{
    action();
    Console.WriteLine($"[{name}]");
    bool any = false;
    foreach (HexCell cell in cells)
    {
        string line = "";
        if (cell.HasIncomingRiver) line += " 入口" + cell.IncomingRiver;
        if (cell.HasOutgoingRiver) line += " 出口" + cell.OutgoingRiver;
        if (line == "") continue;
        any = true;
        Print($"{cell.Index}:{line}");
    }
    if (!any) Console.WriteLine("川はない");
}

// 標高 1 のセルを、3 列 3 行に並べてつなぐ
static HexCell[] CreateCells()
{
    HexCell[] cells = new HexCell[9];
    for (int i = 0; i < 9; i++)
    {
        int column = i % 3, row = i / 3, shift = row % 2;
        HexCell cell = cells[i] = new HexCell { Index = i, Elevation = 1 };
        if (column > 0) cell.SetNeighbor(HexDirection.W, cells[i - 1]);
        if (row == 0) continue;
        int left = column + shift - 1, right = column + shift;
        if (left >= 0)
            cell.SetNeighbor(HexDirection.SW, cells[left + (row - 1) * 3]);
        if (right < 3)
            cell.SetNeighbor(HexDirection.SE, cells[right + (row - 1) * 3]);
    }
    return cells;
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

enum HexDirection { NE, E, SE, SW, W, NW }

static class HexDirectionExtensions
{
    public static HexDirection Opposite(this HexDirection direction) =>
        (int)direction < 3 ? direction + 3 : direction - 3;
}

class HexCell
{
    public int Index, Elevation;
    public bool HasIncomingRiver, HasOutgoingRiver;
    public HexDirection IncomingRiver, OutgoingRiver;
    readonly HexCell[] neighbors = new HexCell[6];

    public HexCell GetNeighbor(HexDirection direction) =>
        neighbors[(int)direction];

    public void SetNeighbor(HexDirection direction, HexCell cell)
    {
        neighbors[(int)direction] = cell;
        cell.neighbors[(int)direction.Opposite()] = this;
    }

    public void SetOutgoingRiver(HexDirection direction)
    {
        if (HasOutgoingRiver && OutgoingRiver == direction) return;
        HexCell neighbor = GetNeighbor(direction);
        if (neighbor == null || Elevation < neighbor.Elevation) return;

        RemoveOutgoingRiver();
        if (HasIncomingRiver && IncomingRiver == direction)
            RemoveIncomingRiver();
        neighbor.RemoveIncomingRiver();
        HasOutgoingRiver = true;
        OutgoingRiver = direction;
        neighbor.HasIncomingRiver = true;
        neighbor.IncomingRiver = direction.Opposite();
    }

    public void SetElevation(int elevation)
    {
        Elevation = elevation;
        if (HasOutgoingRiver
            && Elevation < GetNeighbor(OutgoingRiver).Elevation)
            RemoveOutgoingRiver();
        if (HasIncomingRiver
            && Elevation > GetNeighbor(IncomingRiver).Elevation)
            RemoveIncomingRiver();
    }

    // 出口と、その先の入口を一緒に外す
    public void RemoveOutgoingRiver()
    {
        if (!HasOutgoingRiver) return;
        HasOutgoingRiver = false;
        GetNeighbor(OutgoingRiver).HasIncomingRiver = false;
    }

    // 入口と、その元の出口を一緒に外す
    public void RemoveIncomingRiver()
    {
        if (!HasIncomingRiver) return;
        HasIncomingRiver = false;
        GetNeighbor(IncomingRiver).HasOutgoingRiver = false;
    }
}
