// A の東へ川が流れて B へ入り、B と C の間に道がある地図
HexMap saved = new HexMap();
saved.Cells[0] = new HexCell
{
    Terrain = 2, Elevation = 3, Water = 1, Urban = 3, Farm = 1, Plant = 2,
    Wall = 1, Outgoing = 129
};
saved.Cells[1] = new HexCell
    { Terrain = 4, Elevation = 2, Plant = 3, Incoming = 132, Roads = 2 };
saved.Cells[2] = new HexCell { Elevation = 2, Farm = 2, Roads = 16 };
// D は、川も道もない特別なセル
saved.Cells[3] = new HexCell
    { Terrain = 1, Elevation = 1, Special = 2, Wall = 1 };

byte[] data = saved.Save();
Print($"全部で {data.Length} バイト");
ShowBytes("先頭", data, 0, 4);
for (int i = 0; i < saved.Cells.Length; i++)
{
    ShowBytes($"セル{i}", data, 4 + i * HexCell.Size, 7);
    ShowBytes("", data, 11 + i * HexCell.Size, 4);
}

HexMap map = new HexMap();
Load("最後が欠けた", Resize(data, data.Length - 1));
Load("そのまま", data);
HexCell first = map.Cells[0];
Print($"標高{first.Elevation} 水位{first.Water} 畑{first.Farm}");
Print($"植物{first.Plant} 出口{first.Outgoing}");
string specials = "", walls = "";
foreach (HexCell cell in map.Cells)
{
    specials += " " + cell.Special;
    walls += " " + cell.Wall;
}
Console.WriteLine("特別" + specials);
Console.WriteLine("壁" + walls);
Load("1バイト多い", Resize(data, data.Length + 1));
Load("形式が1", Change((0, 1)));
Load("A標高9 C地形5", Change((5, 9), (26, 5)));
Load("A建物4", Change((7, 4)));
Load("A特別1", Change((10, 1)));
Load("B入口134", Change((23, 134)));
Load("C道64", Change((36, 64)));
// 標高も変えて、断った後の地図に残らないことを確かめる
Load("A標高4 B入口なし", Change((5, 4), (23, 0)));
Load("B標高4 C道なし", Change((16, 4), (36, 0)));
// A から B への川を消し、B から西への出口だけを残す
Load("C標高4 B西へ出口だけ",
    Change((27, 4), (13, 0), (23, 0), (24, 132)));
Load("A標高3から4", Change((5, 4)));

void Load(string name, byte[] bytes)
{
    Console.WriteLine($"[{name}]");
    string before = Elevations();
    Console.WriteLine(map.Load(bytes));
    Console.WriteLine($"標高{before} から{Elevations()}");
}

string Elevations()
{
    string line = "";
    foreach (HexCell cell in map.Cells) line += " " + cell.Elevation;
    return line;
}

// 保存した列の写しを作り、指定した位置の値だけを変える
byte[] Change(params (int index, int value)[] changes)
{
    byte[] copy = (byte[])data.Clone();
    foreach (var (index, value) in changes)
        if (index < copy.Length) copy[index] = (byte)value;
    return copy;
}

// 長さだけを変えた写しを作る。増えた分は 0 になる
static byte[] Resize(byte[] data, int length)
{
    byte[] copy = new byte[length];
    Array.Copy(data, copy, Math.Min(length, data.Length));
    return copy;
}

static void ShowBytes(string name, byte[] data, int start, int count)
{
    string line = name;
    for (int i = start; i < start + count && i < data.Length; i++)
        line += " " + data[i];
    Console.WriteLine(line);
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

class HexMap
{
    const int FormatVersion = 0;
    public HexCell[] Cells =
        { new HexCell(), new HexCell(), new HexCell(), new HexCell() };

    public byte[] Save()
    {
        MemoryStream stream = new MemoryStream();
        using (BinaryWriter writer = new BinaryWriter(stream))
        {
            writer.Write(FormatVersion);
            foreach (HexCell cell in Cells) cell.WriteSave(writer);
        }
        return stream.ToArray();
    }

    public string Load(byte[] data)
    {
        if (data.Length != 4 + Cells.Length * HexCell.Size)
            return "長さが違う";
        using BinaryReader reader = new BinaryReader(new MemoryStream(data));
        int version = reader.ReadInt32();
        if (version != FormatVersion) return "形式が違う";

        HexCell[] loaded = new HexCell[Cells.Length];
        for (int i = 0; i < loaded.Length; i++)
        {
            loaded[i] = HexCell.ReadSave(reader);
            if (!loaded[i].IsValid()) return "値が違う";
        }
        for (int i = 0; i < loaded.Length - 1; i++)
        {
            HexCell cell = loaded[i], east = loaded[i + 1];
            bool road = (cell.Roads & 2) != 0;
            bool eastRoad = (east.Roads & 16) != 0;
            if (road != eastRoad
                || (cell.Outgoing == 129) != (east.Incoming == 132)
                || (cell.Incoming == 129) != (east.Outgoing == 132))
                return "隣と合わない";
        }
        Cells = loaded;
        return "読めた";
    }
}

class HexCell
{
    public const int Size = 11;
    public int Terrain, Elevation, Water, Urban, Farm, Plant, Special;
    // 壁は 0 か 1。川と道は、一バイトへまとめた後の数
    public int Wall, Incoming, Outgoing, Roads;

    public void WriteSave(BinaryWriter writer)
    {
        writer.Write((byte)Terrain);
        writer.Write((byte)Elevation);
        writer.Write((byte)Water);
        writer.Write((byte)Urban);
        writer.Write((byte)Farm);
        writer.Write((byte)Plant);
        writer.Write((byte)Special);
        writer.Write((byte)Wall);
        writer.Write((byte)Incoming);
        writer.Write((byte)Outgoing);
        writer.Write((byte)Roads);
    }

    public static HexCell ReadSave(BinaryReader reader)
    {
        HexCell cell = new HexCell();
        cell.Terrain = reader.ReadByte();
        cell.Elevation = reader.ReadByte();
        cell.Water = reader.ReadByte();
        cell.Urban = reader.ReadByte();
        cell.Farm = reader.ReadByte();
        cell.Plant = reader.ReadByte();
        cell.Special = reader.ReadByte();
        cell.Wall = reader.ReadByte();
        cell.Incoming = reader.ReadByte();
        cell.Outgoing = reader.ReadByte();
        cell.Roads = reader.ReadByte();
        return cell;
    }

    public bool IsValid()
    {
        bool hasRiver = Incoming != 0 || Outgoing != 0;
        if (Special != 0 && (hasRiver || Roads != 0)) return false;
        return Terrain <= 4 && Urban <= 3 && Farm <= 3 && Plant <= 3
            && Special <= 3 && Wall <= 1 && Roads <= 63
            && IsValidRiver(Incoming) && IsValidRiver(Outgoing);
    }

    static bool IsValidRiver(int value) =>
        value == 0 || value >= 128 && value <= 133;
}
