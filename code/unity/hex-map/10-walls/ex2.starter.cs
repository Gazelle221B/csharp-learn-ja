HexCell inside = new HexCell(1, true);
HexCell outside = new HexCell(1, false);
ShowEdge("同じ高さの境目", inside, outside, false, false);
ShowEdge("外から見る", outside, inside, false, false);
ShowEdge("囲いの中どうし", inside, inside, false, false);
ShowEdge("段に道", inside, new HexCell(2, false), false, true);
ShowEdge("下る段に川", inside, new HexCell(0, false), true, false);
ShowEdge("崖", inside, new HexCell(3, false), false, false);
ShowEdge("下りの崖", new HexCell(3, true), outside, false, false);
ShowEdge("外が水没", inside, new HexCell(1, false, true), false, false);
ShowEdge("中が水没", new HexCell(1, true, true), outside, false, true);

ShowCorner("Aだけ", inside, outside, outside);
ShowCorner("Bだけ", outside, inside, outside);
ShowCorner("Cのほかを囲む", inside, inside, outside);
ShowCorner("全部囲む", inside, inside, inside);
ShowCorner("全部外", outside, outside, outside);
ShowCorner("標高0 0 2", new HexCell(0, true),
    new HexCell(0, false), new HexCell(2, false));
ShowCorner("標高0 2 1", new HexCell(0, true),
    new HexCell(2, false), new HexCell(1, false));
ShowCorner("標高2 1 0", new HexCell(2, true),
    new HexCell(1, false), new HexCell(0, false));
ShowCorner("標高3 1 2", new HexCell(3, true),
    new HexCell(1, false), new HexCell(2, false));
ShowCorner("標高0 2 3", new HexCell(0, true),
    new HexCell(2, false), new HexCell(3, false));
ShowCorner("Bが水没", inside, new HexCell(1, false, true), outside);
ShowCorner("Cが水没", inside, outside, new HexCell(1, false, true));

static void ShowEdge(string name,
    HexCell near, HexCell far, bool hasRiver, bool hasRoad)
{
    Console.WriteLine($"[{name}]");
    Console.WriteLine(Wall.GetEdgePieces(near, far, hasRiver, hasRoad));
}

static void ShowCorner(string name, HexCell a, HexCell b, HexCell c)
{
    a = new HexCell("A", a);
    b = new HexCell("B", b);
    c = new HexCell("C", c);
    Console.WriteLine($"[角 {name}]");
    if (a.Walled == b.Walled && a.Walled == c.Walled)
    {
        Console.WriteLine("印が同じ");
        return;
    }

    // A、B、C は、角の周りを回る順に並んでいる
    HexCell pivot = a, left = b, right = c;
    // TODO: 一つだけ印が違うセルを中心役にし、回る順を保つ

    Console.WriteLine($"中心{pivot.Name} 左{left.Name} 右{right.Name}");
    Console.WriteLine(Wall.GetCornerShape(pivot, left, right));
}

class HexCell
{
    public readonly string Name = "";
    public readonly int Elevation;
    public readonly bool Walled, IsUnderwater;

    public HexCell(int elevation, bool walled, bool isUnderwater = false)
    {
        Elevation = elevation;
        Walled = walled;
        IsUnderwater = isUnderwater;
    }

    public HexCell(string name, HexCell cell)
        : this(cell.Elevation, cell.Walled, cell.IsUnderwater)
    {
        Name = name;
    }
}

static class Wall
{
    static bool HasWallBetween(HexCell a, HexCell b)
    {
        // TODO: 囲む印、水没、標高の差を調べる
        return true;
    }

    public static string GetEdgePieces(
        HexCell near, HexCell far, bool hasRiver, bool hasRoad)
    {
        if (!HasWallBetween(near, far)) return "壁なし";
        string pieces = "V1-V2";
        // TODO: 通り道があれば切り口を二つ、なければ中央の壁を二つ足す

        return pieces + " V4-V5";
    }

    public static string GetCornerShape(
        HexCell pivot, HexCell left, HexCell right)
    {
        bool hasLeftWall = HasWallBetween(pivot, left);
        bool hasRightWall = HasWallBetween(pivot, right);
        if (!hasLeftWall && !hasRightWall) return "壁なし";
        if (hasLeftWall && hasRightWall) return "左右をつなぐ";
        // TODO: 続かない側のほうが高ければ、くさび形を選ぶ
        return "";
    }
}
