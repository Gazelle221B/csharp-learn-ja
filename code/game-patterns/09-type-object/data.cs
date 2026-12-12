// 種類を、文字(1 行に 1 種類: 名前,記号,硬さ,点)から作ります。
// 種類の数や値を変えるときは、文字を変えるだけです。コードは変わりません。
string first = """
    ふつう,#,1,10
    かたい,@,3,30
    氷,~,2,15
    """;
string tuned = """
    ふつう,#,1,10
    かたい,@,2,30
    氷,~,2,15
    """;

Console.WriteLine("1 つ目の文字を読む");
Play(Load(first), "@~#");
Console.WriteLine("かたい の硬さを 2 に変えた文字を読む");
Play(Load(tuned), "@~#");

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

// 残っているいちばん左のブロックに 1 フレームに 1 回当て、全部崩れるまで続けます。
void Play(Dictionary<char, BlockKind> kinds, string layout)
{
    List<Block> blocks = new List<Block>();
    foreach (char mark in layout)
    {
        blocks.Add(new Block(kinds[mark]));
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
