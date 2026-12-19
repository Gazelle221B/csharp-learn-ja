ShowRiver(false, HexDirection.W);
for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
    ShowRiver(true, d);

foreach (int value in new[] { 0, 128, 131, 133, 127, 134, 255 })
    Print($"川 {value} を読む {SaveCode.DecodeRiver(value)}");

ShowRoads();
ShowRoads(HexDirection.E, HexDirection.W);
ShowRoads(HexDirection.NE, HexDirection.E, HexDirection.SW);
ShowRoads(HexDirection.NE, HexDirection.E, HexDirection.SE,
    HexDirection.SW, HexDirection.W, HexDirection.NW);

foreach (int value in new[] { 0, 18, 11, 63, 64 })
{
    Print($"[道 {value} を読む]");
    string names = "";
    for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
        if (SaveCode.HasRoad(value, d)) names += " " + d;
    if (!SaveCode.IsValidRoads(value)) names = " 読めない";
    Console.WriteLine(names == "" ? " なし" : names);
}

static void ShowRiver(bool hasRiver, HexDirection direction)
{
    string name = hasRiver ? direction.ToString() : "なし";
    Print($"川 {name} を書く {SaveCode.EncodeRiver(hasRiver, direction)}");
}

static void ShowRoads(params HexDirection[] directions)
{
    bool[] roads = new bool[6];
    string names = "";
    foreach (HexDirection d in directions)
    {
        roads[(int)d] = true;
        names += " " + d;
    }
    Console.WriteLine($"[道{(names == "" ? " なし" : names)}]");
    Print($" 書く {SaveCode.EncodeRoads(roads)}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

enum HexDirection { NE, E, SE, SW, W, NW }

static class SaveCode
{
    public static byte EncodeRiver(bool hasRiver, HexDirection direction)
    {
        return (byte)(hasRiver ? 128 + (int)direction : 0);
    }

    public static string DecodeRiver(int value)
    {
        if (value == 0) return "なし";
        if (value < 128 || value > 133) return "読めない";
        return ((HexDirection)(value - 128)).ToString();
    }

    public static byte EncodeRoads(bool[] roads)
    {
        int flags = 0;
        for (int i = 0; i < roads.Length; i++)
        {
            if (roads[i]) flags |= 1 << i;
        }
        return (byte)flags;
    }

    public static bool HasRoad(int flags, HexDirection direction)
    {
        return (flags & (1 << (int)direction)) != 0;
    }

    public static bool IsValidRoads(int flags) => flags >= 0 && flags <= 63;
}
