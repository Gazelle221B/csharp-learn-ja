// 銅は、硬さを自分で持ち、点を かたい から受け継ぎます。Points が親の点を受け継ぐようにします。TODO を書いてください。
string data = """
    ふつう,#,1,10,
    かたい,@,3,30,
    金,$,,100,かたい
    銅,&,2,,かたい
    """;
Show(Load(data));

List<BlockKind> Load(string text)
{
    List<BlockKind> kinds = new List<BlockKind>();
    foreach (string line in text.Split('\n'))
    {
        string[] cells = line.Trim().Split(',');
        // 親は、先に読んだ種類から名前で探します。
        BlockKind? parent = cells[4] == "" ? null : kinds.First(kind => kind.Name == cells[4]);
        int? hardness = cells[2] == "" ? null : int.Parse(cells[2]);
        int? points = cells[3] == "" ? null : int.Parse(cells[3]);
        kinds.Add(new BlockKind(cells[0], cells[1][0], hardness, points, parent));
    }
    return kinds;
}

void Show(List<BlockKind> kinds)
{
    foreach (BlockKind kind in kinds)
    {
        string from = kind.Parent == null ? "" : $"(親 {kind.Parent.Name})";
        Console.WriteLine($"  {kind.Name} {kind.Mark} 硬さ {kind.Hardness} 点 {kind.Points}{from}");
    }
}

class BlockKind
{
    readonly int? hardness;
    readonly int? points;

    public BlockKind(string name, char mark, int? hardness, int? points, BlockKind? parent)
    {
        Name = name;
        Mark = mark;
        this.hardness = hardness;
        this.points = points;
        Parent = parent;
    }

    public string Name { get; }
    public char Mark { get; }
    public BlockKind? Parent { get; }

    // 自分の値があればそれを、なければ親の値を使います(親をたどって探す)。
    public int Hardness => hardness ?? Parent!.Hardness;
    // TODO: 自分の点がなければ(null なら)、親の点を使う
    public int Points => points ?? 0;
}
