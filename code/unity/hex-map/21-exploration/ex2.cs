string state = "";
// 番号は左手前から右へ進む。7 列 4 行。16 は湖
HexMap map = new HexMap(7, 4);
map.Cells[16].Data[0] = 3;
map.Cells[16].Data[2] = 1;
map.Cells[27].Data[10] = 63;
// 駒は左手前から奥へ回り、右まで進んで探索する
foreach (int i in new[] { 0, 7, 14, 22, 23, 24, 25, 18, 12 }) map.PutUnit(i);
Show("探索した後");
FindPath(12, 0);
FindPath(12, 3);
FindPath(12, 16);
FindPath(0, 12);
FindPath(14, 0);

byte[] saved = map.Save();
Console.WriteLine($"長さ {saved.Length}");
Console.WriteLine(Convert.ToHexString(saved, 4, 12));
Console.WriteLine(Convert.ToHexString(saved, 4 + 16 * 12, 12));
Console.WriteLine(Convert.ToHexString(saved, 4 + 27 * 12, 12));

map = new HexMap(7, 4);
Load("形式3", saved);
FindPath(12, 0);
// 形式2 と 0 は、一つのセルが 11 バイト
Load("印が2", Change(saved, 4 + 27 * 12 + 11, 2));
Load("形式4", Change(saved, 0, 4));
Load("途中で切れた", saved[..100]);
// 駒の番号は、データの最後の 4 バイト。盤の番号は 0 から 27
Load("駒が28", Change(saved, saved.Length - 4, 28));
byte[] negative = (byte[])saved.Clone();
Array.Fill(negative, (byte)255, saved.Length - 4, 4);
Load("駒が-1", negative);
Load("形式2", MakeOld(saved, 2));
FindPath(12, 0);
FindPath(12, 18);
Load("形式0", MakeOld(saved, 0));

static byte[] Change(byte[] data, int index, byte value)
{
    byte[] copy = (byte[])data.Clone();
    copy[index] = value;
    return copy;
}

// 探索の印がない、前の形式のデータを作る
static byte[] MakeOld(byte[] data, byte version)
{
    List<byte> old = new List<byte> { version, 0, 0, 0 };
    for (int i = 0; i < 28; i++)
        old.AddRange(data[(4 + i * 12)..(4 + i * 12 + 11)]);
    // 駒の記録は、形式2 から入った
    if (version >= 2) old.AddRange(data[(4 + 28 * 12)..]);
    return old.ToArray();
}

void Load(string name, byte[] data)
{
    string result = "読めた";
    try
    {
        map.Load(data);
    }
    catch (Exception)
    {
        result = "断る";
    }
    Show($"{name} {result}");
}

// @ は駒、o は今見える、- は前に見た、空いた場所は未探索
void Show(string name)
{
    int explored = 0, total = 0;
    foreach (HexCell cell in map.Cells)
    {
        if (cell.IsExplored) explored++;
        total += cell.VisibilityCount;
    }
    string lines = $"探索済み{explored} 人数の合計{total}";
    for (int row = 3; row >= 0; row--)
    {
        string line = row % 2 == 0 ? "|" : "| ";
        for (int column = 0; column < 7; column++)
        {
            HexCell cell = map.Cells[column + row * 7];
            line += cell.HasUnit ? "@ " : cell.VisibilityCount > 0 ? "o " :
                cell.IsExplored ? "- " : "  ";
        }
        lines += "\n" + line.TrimEnd();
    }
    Console.WriteLine($"[{name}]");
    Console.WriteLine(lines == state ? "変わらない" : lines);
    state = lines;
}

void FindPath(int start, int goal)
{
    List<int> path = map.FindPath(start, goal);
    string result = path.Count == 0 ? "届かない" : string.Join(" ", path);
    Console.WriteLine($"{start} から {goal}");
    Console.WriteLine($"  {result}");
}

class HexCell
{
    public int Index, Column, Row, VisibilityCount;
    public bool HasUnit, IsExplored;
    // 地形、標高、水位の順に並ぶ、前から保存している 11 バイト
    public byte[] Data = new byte[11];
    public bool IsUnderwater => Data[2] > Data[1];

    public bool IsValidDestination()
    {
        return IsExplored && !IsUnderwater && !HasUnit;
    }
}

class HexMap
{
    readonly int width, height;
    public readonly HexCell[] Cells;
    HexCell unit;

    public HexMap(int width, int height)
    {
        this.width = width;
        this.height = height;
        Cells = new HexCell[width * height];
        for (int i = 0; i < Cells.Length; i++)
            Cells[i] = new HexCell
                { Index = i, Column = i % width, Row = i / width };
    }

    // 駒を移し、一歩先までの視界も移す
    public void PutUnit(int index)
    {
        if (unit != null)
        {
            unit.HasUnit = false;
            AddVisibility(-1);
        }
        unit = Cells[index];
        unit.HasUnit = true;
        AddVisibility(1);
    }

    void AddVisibility(int amount)
    {
        unit.VisibilityCount += amount;
        unit.IsExplored = true;
        for (int d = 0; d < 6; d++)
        {
            HexCell neighbor = GetNeighbor(unit, d);
            if (neighbor == null) continue;
            neighbor.VisibilityCount += amount;
            neighbor.IsExplored = true;
        }
    }

    // 幅優先探索で、歩数の少ない道筋を調べる
    public List<int> FindPath(int start, int goal)
    {
        List<int> path = new List<int>();
        HexCell[] pathFrom = new HexCell[Cells.Length];
        pathFrom[start] = Cells[start];
        Queue<HexCell> frontier = new Queue<HexCell>();
        frontier.Enqueue(Cells[start]);
        while (frontier.Count > 0 && pathFrom[goal] == null)
        {
            HexCell current = frontier.Dequeue();
            for (int d = 0; d < 6; d++)
            {
                HexCell neighbor = GetNeighbor(current, d);
                if (neighbor == null || pathFrom[neighbor.Index] != null)
                    continue;
                if (!neighbor.IsValidDestination()) continue;
                pathFrom[neighbor.Index] = current;
                frontier.Enqueue(neighbor);
            }
        }
        if (pathFrom[goal] == null) return path;
        for (int i = goal; i != start; i = pathFrom[i].Index) path.Insert(0, i);
        path.Insert(0, start);
        return path;
    }

    public byte[] Save()
    {
        using MemoryStream stream = new MemoryStream();
        using BinaryWriter writer = new BinaryWriter(stream);
        writer.Write(3);
        foreach (HexCell cell in Cells)
        {
            writer.Write(cell.Data);
            writer.Write(cell.IsExplored ? (byte)1 : (byte)0);
        }
        writer.Write(unit.Index);
        writer.Flush();
        return stream.ToArray();
    }

    public void Load(byte[] data)
    {
        using BinaryReader reader = new BinaryReader(new MemoryStream(data));
        int version = reader.ReadInt32();
        Check(version >= 0 && version <= 3);
        int cellSize = 12;
        if (version < 3) cellSize = 11;
        int unitSize = version >= 2 ? 4 : 0;
        Check(data.Length == 4 + Cells.Length * cellSize + unitSize);
        // 先に全部を読んで確かめる
        byte[][] values = new byte[Cells.Length][];
        bool[] explored = new bool[Cells.Length];
        for (int i = 0; i < Cells.Length; i++)
        {
            values[i] = reader.ReadBytes(11);
            if (version >= 3)
            {
                byte value = reader.ReadByte();
                Check(value <= 1);
                explored[i] = value == 1;
            }
        }
        int unitIndex = version >= 2 ? reader.ReadInt32() : -1;
        if (version >= 2) Check(unitIndex >= 0 && unitIndex < Cells.Length);

        unit = null;
        for (int i = 0; i < Cells.Length; i++)
        {
            HexCell cell = Cells[i];
            cell.Data = values[i];
            cell.HasUnit = false;
            cell.IsExplored = explored[i];
            cell.VisibilityCount = 0;
        }
        // 置いた駒から、今の視界を数え直す
        if (unitIndex >= 0) PutUnit(unitIndex);
    }

    // 正しくなければ、読み込みをやめる
    static void Check(bool valid)
    {
        if (!valid) throw new InvalidDataException("保存データが正しくありません");
    }

    // 方角は 0 から NE、E、SE、SW、W、NW の順。盤の外なら null
    HexCell GetNeighbor(HexCell cell, int direction)
    {
        int odd = cell.Row & 1;
        var (column, row) = direction switch
        {
            0 => (odd, 1),
            1 => (1, 0),
            2 => (odd, -1),
            3 => (odd - 1, -1),
            4 => (-1, 0),
            _ => (odd - 1, 1)
        };
        column += cell.Column;
        row += cell.Row;
        if (column < 0 || column >= width || row < 0 || row >= height)
            return null;
        return Cells[column + row * width];
    }
}
