// ブロックの種類ごとにサブクラスを作ります。並びの文字から、どのクラスを作るかは Make の switch で決めます。
// 後から「氷 ~」のクラス IceBlock を足しましたが、Make の switch に足し忘れました。
Show("#@#");
Show("#~@");

void Show(string layout)
{
    Console.WriteLine($"並び {layout}");
    try
    {
        foreach (char mark in layout)
        {
            Block block = Make(mark);
            Console.WriteLine($"  {block.Name} {block.Mark} 硬さ {block.Hits} 点 {block.Points}");
        }
    }
    catch (ArgumentException error)
    {
        Console.WriteLine($"  作れない: {error.Message}");
    }
}

Block Make(char mark) => mark switch
{
    '#' => new NormalBlock(),
    '@' => new HardBlock(),
    _ => throw new ArgumentException($"{mark} は知らない記号です"),
};

abstract class Block
{
    protected Block(int hardness) => Hits = hardness;
    public abstract string Name { get; }
    public abstract char Mark { get; }
    public abstract int Points { get; }
    public int Hits { get; private set; } // あと何回当てると壊れるか
}

class NormalBlock : Block
{
    public NormalBlock() : base(1) { }
    public override string Name => "ふつう";
    public override char Mark => '#';
    public override int Points => 10;
}

class HardBlock : Block
{
    public HardBlock() : base(3) { }
    public override string Name => "かたい";
    public override char Mark => '@';
    public override int Points => 30;
}

// 後から足した種類。クラスを足し、Make にも足し、ビルドし直さないと使えない。
class IceBlock : Block
{
    public IceBlock() : base(2) { }
    public override string Name => "氷";
    public override char Mark => '~';
    public override int Points => 15;
}
