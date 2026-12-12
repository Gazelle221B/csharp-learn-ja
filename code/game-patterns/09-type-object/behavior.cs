// 数はデータに書けますが、「壊れたら両隣も壊す」のような動きは、データだけでは書けません。
// 動きはコード(effects の辞書)に用意しておき、データには、その名前だけを書きます(名前,記号,硬さ,点,壊れたとき)。
Dictionary<string, Func<List<Block>, int, int>> effects = new Dictionary<string, Func<List<Block>, int, int>>();
effects["なし"] = (blocks, index) => 0;
effects["爆発"] = (blocks, index) => BreakAt(blocks, index - 1) + BreakAt(blocks, index + 1);

string data = """
    ふつう,#,1,10,なし
    かたい,@,3,30,なし
    爆弾,*,1,5,爆発
    回転,&,1,5,回る
    """;
Dictionary<char, BlockKind> kinds = Load(data);

List<Block> stage = new List<Block>();
foreach (char mark in "#*@#")
{
    stage.Add(new Block(kinds[mark]));
}
int score = 0;
for (int frame = 1; frame <= 3; frame++)
{
    Block target = stage.First(block => block.Hits > 0);
    int index = stage.IndexOf(target);
    if (target.Hit())
    {
        score += target.Kind.Points;
        score += effects[target.Kind.Effect](stage, index); // 名前で動きを選んで呼ぶ
    }
    Console.WriteLine($"{frame}: {Draw(stage)}  点 {score}");
}

Dictionary<char, BlockKind> Load(string text)
{
    Dictionary<char, BlockKind> kinds = new Dictionary<char, BlockKind>();
    foreach (string line in text.Split('\n'))
    {
        string[] cells = line.Trim().Split(',');
        if (!effects.ContainsKey(cells[4]))
        {
            Console.WriteLine($"読めない種類: {cells[0]}(動き「{cells[4]}」はコードに用意されていない)");
            continue;
        }
        BlockKind kind = new BlockKind(cells[0], cells[1][0], int.Parse(cells[2]), int.Parse(cells[3]), cells[4]);
        kinds[kind.Mark] = kind;
    }
    return kinds;
}

// 残っていれば壊して、その点を返します。
int BreakAt(List<Block> blocks, int index)
{
    if (index < 0 || index >= blocks.Count || blocks[index].Hits == 0) return 0;
    blocks[index].Break();
    return blocks[index].Kind.Points;
}

string Draw(List<Block> blocks) =>
    string.Join(" ", blocks.Select(block => block.Hits > 0 ? $"{block.Kind.Mark}{block.Hits}" : ".."));

class BlockKind
{
    public BlockKind(string name, char mark, int hardness, int points, string effect)
    {
        Name = name;
        Mark = mark;
        Hardness = hardness;
        Points = points;
        Effect = effect;
    }

    public string Name { get; }
    public char Mark { get; }
    public int Hardness { get; }
    public int Points { get; }
    public string Effect { get; } // 壊れたときの動きの名前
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

    public void Break() => Hits = 0;
}
