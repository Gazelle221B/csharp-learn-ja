// 中心のセルの周りに、標高の違う隣を置く。北西は地図の外
HexCell center = new HexCell { Elevation = 2 };
HexCell[] around = new HexCell[6];
int[] elevations = { 3, 4, 1, 2, 2 };
for (int i = 0; i < elevations.Length; i++)
{
    around[i] = new HexCell { Elevation = elevations[i] };
    center.SetNeighbor((HexDirection)i, around[i]);
}
center.SetRiver(HexDirection.W);

Run("NEへ追加", () => center.AddRoad(HexDirection.NE));
Run("Eへ追加", () => center.AddRoad(HexDirection.E));
Run("Eの隣から追加", () => around[1].AddRoad(HexDirection.W));
Run("SEへ追加", () => center.AddRoad(HexDirection.SE));
Run("SWへ追加", () => center.AddRoad(HexDirection.SW));
Run("Wへ追加", () => center.AddRoad(HexDirection.W));
Run("NWへ追加", () => center.AddRoad(HexDirection.NW));
Run("中心の標高を1", () => center.SetElevation(1));
Run("SEへ川を追加", () => center.SetRiver(HexDirection.SE));
Run("SWの隣の標高を3", () => around[3].SetElevation(3));
Run("SWの隣を2へ戻す", () => around[3].SetElevation(2));
Run("隣から追加", () => around[3].AddRoad(HexDirection.NE));
Run("SWの道を削除", () => center.SetRoad(HexDirection.SW, false));

void Run(string name, Action action)
{
    action();
    Console.WriteLine($"[{name}]");
    Console.WriteLine($"中心:{center.RoadNames()}");
    for (int i = 0; i < around.Length; i++)
    {
        if (around[i] == null || around[i].RoadNames() == "") continue;
        Console.WriteLine($"{(HexDirection)i}の隣:{around[i].RoadNames()}");
    }
}

enum HexDirection { NE, E, SE, SW, W, NW }

static class HexDirectionExtensions
{
    public static HexDirection Opposite(this HexDirection direction) =>
        (int)direction < 3 ? direction + 3 : direction - 3;
}

class HexCell
{
    public int Elevation;
    readonly bool[] roads = new bool[6];
    readonly bool[] rivers = new bool[6];
    readonly HexCell[] neighbors = new HexCell[6];

    public void SetNeighbor(HexDirection direction, HexCell cell)
    {
        neighbors[(int)direction] = cell;
        cell.neighbors[(int)direction.Opposite()] = this;
    }

    public int GetElevationDifference(HexDirection direction) =>
        Math.Abs(Elevation - neighbors[(int)direction].Elevation);

    public void AddRoad(HexDirection direction)
    {
        if (neighbors[(int)direction] != null
            && !roads[(int)direction]
            && !rivers[(int)direction]
            && GetElevationDifference(direction) <= 1)
            SetRoad(direction, true);
    }

    public void SetRoad(HexDirection direction, bool state)
    {
        roads[(int)direction] = state;
        HexCell neighbor = neighbors[(int)direction];
        neighbor.roads[(int)direction.Opposite()] = state;
    }

    public void SetElevation(int elevation)
    {
        Elevation = elevation;
        for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
        {
            if (roads[(int)d] && GetElevationDifference(d) > 1)
                SetRoad(d, false);
        }
    }

    public void SetRiver(HexDirection direction)
    {
        rivers[(int)direction] = true;
        neighbors[(int)direction].rivers[(int)direction.Opposite()] = true;
        SetRoad(direction, false);
    }

    public string RoadNames()
    {
        string names = "";
        for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
            if (roads[(int)d]) names += " " + d;
        return names;
    }
}
