string state = "";
HexUnitFile file = new HexUnitFile(5, 5);
file.Units.Add(new HexUnit(3, 4, 90));
file.Units.Add(new HexUnit(0, 4, 270.5f));
file.Units.Add(new HexUnit(4, 1, -30));
Show("保存前");
byte[] saved = file.Save();
for (int i = 0; i < saved.Length; i += 4)
    Console.WriteLine(Convert.ToHexString(saved, i, 4));

file.Units.Clear();
Load("保存した駒", saved);

// 版、駒の数、X と Z と向き
Load("版3", Make(3, 0));
Load("版-1", Make(-1));
Load("数が負", Make(2, -1));
Load("数が多すぎる", Make(2, 26));
Load("途中で切れた", Make(2, 2, 0, 0, 0f, 1, 0));
Load("後ろに余り", Make(2, 1, 0, 0, 0f, 7));
Load("同じセル", Make(2, 2, 1, 2, 0f, 1, 2, 90f));
Load("一つ目と同じセル", Make(2, 3, 1, 2, 0f, 0, 0, 0f, 1, 2, 90f));
Load("行が負", Make(2, 1, 0, -1, 0f));
Load("行が外", Make(2, 1, 0, 5, 0f));
Load("列が負", Make(2, 1, -3, 4, 0f));
Load("列が外", Make(2, 1, 3, 4, 0f));
Load("向きが数でない", Make(2, 1, 0, 0, float.NaN));
Load("向きが無限", Make(2, 1, 0, 0, float.PositiveInfinity));
Load("向きが負の無限", Make(2, 1, 0, 0, float.NegativeInfinity));
Load("二つ目が列の外", Make(2, 2, 0, 0, 0f, 5, 0, 0f));

Load("四隅", Make(2, 4, 0, 0, 0f, 4, 0, 60f, -2, 4, 90f, 2, 4, 30f));
Load("同じ X で別の行", Make(2, 2, 0, 0, 0f, 0, 2, 30f));
Load("版2 駒なし", Make(2, 0));
Load("保存した駒", saved);
Load("版1", Make(1));
Load("保存した駒", saved);
Load("版0", Make(0));

// 値を順に書いた、保存データを作る
static byte[] Make(params object[] values)
{
    using MemoryStream stream = new MemoryStream();
    using BinaryWriter writer = new BinaryWriter(stream);
    foreach (object value in values)
    {
        if (value is float number) writer.Write(number);
        else writer.Write((int)value);
    }
    writer.Flush();
    return stream.ToArray();
}

void Load(string name, byte[] data)
{
    string result = "読めた";
    try
    {
        file.Load(data);
    }
    catch (InvalidDataException)
    {
        result = "断る";
    }
    catch (EndOfStreamException)
    {
        result = "データが足りない";
    }
    Show($"{name} {result}");
}

// 列,行,向き を並べる
void Show(string name)
{
    string line = file.Units.Count == 0 ? "駒なし" : "";
    foreach (HexUnit unit in file.Units)
        line += FormattableString.Invariant(
            $"{unit.Column},{unit.Row},{unit.Orientation} ");
    Console.WriteLine($"[{name}]");
    Console.WriteLine(line == state ? "変わらない" : line.TrimEnd());
    state = line;
}

record struct HexUnit(int Column, int Row, float Orientation);

class HexUnitFile
{
    readonly int width, height;
    public readonly List<HexUnit> Units = new List<HexUnit>();

    public HexUnitFile(int width, int height)
    {
        this.width = width;
        this.height = height;
    }

    // ここでは地形を省き、版のすぐ後ろへ駒を書く
    public byte[] Save()
    {
        using MemoryStream stream = new MemoryStream();
        using BinaryWriter writer = new BinaryWriter(stream);
        writer.Write(2);
        writer.Write(Units.Count);
        foreach (HexUnit unit in Units)
        {
            writer.Write(unit.Column - unit.Row / 2);
            writer.Write(unit.Row);
            writer.Write(unit.Orientation);
        }
        writer.Flush();
        return stream.ToArray();
    }

    public void Load(byte[] data)
    {
        using BinaryReader reader = new BinaryReader(new MemoryStream(data));
        int version = reader.ReadInt32();
        Check(version >= 0 && version <= 2);
        List<HexUnit> loaded = new List<HexUnit>();
        if (version >= 2) ReadUnits(reader, loaded);
        Check(reader.BaseStream.Position == data.Length);
        // ここまで来たら、全部の値が正しい
        Units.Clear();
        Units.AddRange(loaded);
    }

    void ReadUnits(BinaryReader reader, List<HexUnit> loaded)
    {
        Stream stream = reader.BaseStream;
        int count = reader.ReadInt32();
        Check(count >= 0 && count <= width * height);
        // 駒 1 個は 12 バイト
        Check(stream.Length - stream.Position == count * 12);
        for (int i = 0; i < count; i++)
        {
            int x = reader.ReadInt32();
            int z = reader.ReadInt32();
            float orientation = reader.ReadSingle();
            Check(z >= 0 && z < height);
            int column = x + z / 2;
            Check(column >= 0 && column < width);
            Check(float.IsFinite(orientation));
            foreach (HexUnit unit in loaded)
                Check(unit.Column != column || unit.Row != z);
            loaded.Add(new HexUnit(column, z, orientation));
        }
    }

    // 正しくなければ、読み込みをやめる
    static void Check(bool valid)
    {
        if (!valid) throw new InvalidDataException("保存データが正しくありません");
    }
}
