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

byte[] data = saved.Save();
Print($"全部で {data.Length} バイト");
ShowBytes("先頭", data, 0, 4);
for (int i = 0; i < 3; i++)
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
Load("1バイト多い", Resize(data, data.Length + 1));
Load("形式が1", Change((0, 1)));
Load("A標高9 C地形5", Change((5, 9), (26, 5)));
Load("A建物4", Change((7, 4)));
Load("A特別1", Change((10, 1)));
Load("B入口134", Change((23, 134)));
Load("C道64", Change((36, 64)));
Load("B入口なし", Change((23, 0)));
Load("C道なし", Change((36, 0)));
Load("A標高3から4", Change((5, 4)));

void Load(string name, byte[] bytes)
{
    Console.WriteLine($"[{name}]");
    Console.WriteLine(map.Load(bytes));
    HexCell[] c = map.Cells;
    Print($"標高 {c[0].Elevation} {c[1].Elevation} {c[2].Elevation}");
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
        { new HexCell(), new HexCell(), new HexCell() };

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
        // TODO: 長さが、形式番号と全セルの合計に合うかを確かめる
        if (data.Length < 4) return "長さが違う";
        using BinaryReader reader = new BinaryReader(new MemoryStream(data));
        int version = reader.ReadInt32();
        // TODO: 今の形式だけを受け付ける


        HexCell[] loaded = new HexCell[Cells.Length];
        // TODO: 全セルを先に読み、使えない値がないかを確かめる
        for (int i = 0; i < loaded.Length; i++) loaded[i] = new HexCell();
        for (int i = 0; i < loaded.Length - 1; i++)
        {
            HexCell cell = loaded[i], east = loaded[i + 1];
            // TODO: 東隣と、川と道の記録がそろっているかを確かめる

        }
        // TODO: すべて通った後で、地図へ適用する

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
        // TODO: 残りの十項目を、決めた順に一バイトずつ書く

    }

    public static HexCell ReadSave(BinaryReader reader)
    {
        HexCell cell = new HexCell();
        cell.Terrain = reader.ReadByte();
        // TODO: 書いた順と同じ順に、残りの十項目を読む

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
