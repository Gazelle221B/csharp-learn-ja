// 新しい種類「木 =」(硬さ 2、点 20)を、コードを変えずに、文字に 1 行足すだけで使えるようにします。TODO を書いてください。
// TODO: data の最後に「木,=,2,20」の行を足す
string data = """
    ふつう,#,1,10
    かたい,@,3,30
    """;

Play(Load(data), "=#=");

Dictionary<char, BlockKind> Load(string text)
{
    Dictionary<char, BlockKind> kinds = new Dictionary<char, BlockKind>();
    foreach (string line in text.Split('\n'))
    {
        string[] cells = line.Trim().Split(',');
        BlockKind kind = new BlockKind(cells[0], cells[1][0], int.Parse(cells[2]), int.Parse(cells[3]));
        kinds[kind.Mark] = kind;
        Console.WriteLine($"  {kind.Name} {kind.Mark} 硬さ {kind.Hardness} 点 {kind.Points}");
    }
    return kinds;
}

void Play(Dictionary<char, BlockKind> kinds, string layout)
{
    List<Block> blocks = new List<Block>();
    foreach (char mark in layout)
    {
        if (kinds.TryGetValue(mark, out BlockKind? kind)) blocks.Add(new Block(kind));
        else Console.WriteLine($"  {mark} の種類がない");
    }
    int frames = 0;
    int score = 0;
    while (blocks.Any(block => block.Hits > 0))
    {
        Block target = blocks.First(block => block.Hits > 0);
        if (target.Hit()) score += target.Kind.Points;
        frames++;
    }
    Console.WriteLine($"  並び {layout} を全部崩すのに {frames} フレーム、点 {score}");
}

class BlockKind
{
    public BlockKind(string name, char mark, int hardness, int points)
    {
        Name = name;
        Mark = mark;
        Hardness = hardness;
        Points = points;
    }

    public string Name { get; }
    public char Mark { get; }
    public int Hardness { get; }
    public int Points { get; }
}

class Block
{
    public Block(BlockKind kind)
    {
        Kind = kind;
        Hits = kind.Hardness;
    }

    public BlockKind Kind { get; }
    public int Hits { get; private set; }

    public bool Hit()
    {
        Hits--;
        return Hits == 0;
    }
}
