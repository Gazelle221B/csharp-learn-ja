// 種類を、サブクラスではなく 1 つのクラス BlockKind のオブジェクトにします。
// ブロック(Block)は、自分の種類を指すだけです。あと何回で壊れるかは、ブロックごとに持ちます。
Dictionary<char, BlockKind> kinds = new Dictionary<char, BlockKind>();
kinds['#'] = new BlockKind("ふつう", '#', 1, 10);
kinds['@'] = new BlockKind("かたい", '@', 3, 30);
kinds['~'] = new BlockKind("氷", '~', 2, 15); // 種類を足すのは、この 1 行だけ

List<Block> blocks = new List<Block>();
foreach (char mark in "#~@#")
{
    blocks.Add(new Block(kinds[mark]));
}
Console.WriteLine($"左から 1 番目と 4 番目は同じ種類のオブジェクト: {blocks[0].Kind == blocks[3].Kind}");

// ボールは毎フレーム、残っているいちばん左のブロックに当たります。
int score = 0;
for (int frame = 1; frame <= 4; frame++)
{
    Block target = blocks.First(block => block.Hits > 0);
    if (target.Hit()) score += target.Kind.Points;
    Console.WriteLine($"{frame}: {Draw(blocks)}  点 {score}");
}

// 残っているブロックは「記号 + あと何回」、壊れたブロックは .. で描きます。
string Draw(List<Block> blocks) =>
    string.Join(" ", blocks.Select(block => block.Hits > 0 ? $"{block.Kind.Mark}{block.Hits}" : ".."));

// 種類のオブジェクト。同じ種類のブロック全部が、この 1 つを指します。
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
        Hits = kind.Hardness; // 始めの値だけ、種類から写す
    }

    public BlockKind Kind { get; }
    public int Hits { get; private set; }

    // 1 回当たる。壊れたら true を返す。
    public bool Hit()
    {
        Hits--;
        return Hits == 0;
    }
}
