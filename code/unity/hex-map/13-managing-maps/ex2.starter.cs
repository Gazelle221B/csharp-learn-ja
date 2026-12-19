ShowWrite(40, 30);
ShowWrite(300, 25);

Read("形式0", Make(0, 0, 0, 3304));
Read("形式1 小", Make(1, 20, 15, 3312));
Read("形式1 中", Make(1, 40, 30, 13212));
Read("形式1 横長", Make(1, 300, 25, 82512));
Read("形式1 縦長", Make(1, 25, 300, 82512));
Read("最後が欠けた中", Make(1, 40, 30, 13211));
Read("形式0で1バイト多い", Make(0, 0, 0, 3305));
Read("列が41", Make(1, 41, 30, 13542));
Read("形式2", Make(2, 20, 15, 3312));
Read("負の形式", Make(-1, 20, 15, 3312));
Read("3バイトだけ", Make(1, 20, 15, 3));
Read("8バイトだけ", Make(1, 20, 15, 8));

static void ShowWrite(int width, int height)
{
    MemoryStream stream = new MemoryStream();
    using (BinaryWriter writer = new BinaryWriter(stream))
        MapHeader.Write(writer, width, height);
    Print($"[{width}列 {height}行の先頭]");
    Console.WriteLine(string.Join(" ", stream.ToArray()));
}

static void Read(string name, byte[] data)
{
    MapHeader header = MapHeader.Read(data);
    Console.WriteLine($"[{name}]");
    if (header.Error != "")
    {
        Console.WriteLine(header.Error);
        return;
    }
    Print($"{header.Width}列 {header.Height}行");
    Print($"列6 行7 は {header.GetCellStart(6, 7)}");
}

// 指定した先頭を持ち、全体が length バイトの記録を作る
static byte[] Make(int version, int width, int height, int length)
{
    MemoryStream stream = new MemoryStream();
    using (BinaryWriter writer = new BinaryWriter(stream))
    {
        writer.Write(version);
        writer.Write(width);
        writer.Write(height);
    }
    byte[] data = new byte[length];
    Array.Copy(stream.ToArray(), data, Math.Min(length, 12));
    return data;
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

class MapHeader
{
    const int FormatVersion = 1;
    const int CellSize = 11;

    public string Error = "";
    public int Width = 20, Height = 15;
    // 一つ目のセルの記録が始まる位置
    public int Start = 4;

    public static void Write(BinaryWriter writer, int width, int height)
    {
        // TODO: 形式番号、列数、行数の順に四バイトずつ書く

    }

    public static MapHeader Read(byte[] data)
    {
        MapHeader header = new MapHeader();
        using BinaryReader reader = new BinaryReader(new MemoryStream(data));
        int version = 0;
        // TODO: 四バイトあるかを確かめ、形式番号を読んで 0 と 1 だけ通す

        // TODO: 形式 1 なら、十二バイトあるかを確かめて大きさを読む

        // TODO: 作れる大きさで、全セルぶんの長さがあるかを確かめる

        return header;
    }

    public int GetCellStart(int column, int row)
    {
        // TODO: 先頭の長さの後へ、前にあるセルのバイト数を足す
        return 0;
    }

    static MapHeader Fail(string message) =>
        new MapHeader { Error = message };

    static bool IsValidMapSize(int width, int height) =>
        width > 0 && height > 0 && width % 5 == 0 && height % 5 == 0
        && (long)width * height <= 10000;
}
