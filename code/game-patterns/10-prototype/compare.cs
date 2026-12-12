// 見本を写す(この回)と、種類を指す(第9回)を比べます。どちらも、置いた後で見本や種類を 2 段に変えます。
// 写した物は、写したときの値のままです。種類を指す物は、種類の今の値を読みます。
Dictionary<string, Snowman> shelf = new Dictionary<string, Snowman>();
shelf["ちび"] = new Snowman("ちび", 1, 0);
List<Snowman> copies = new List<Snowman> { shelf["ちび"] with { X = 1 }, shelf["ちび"] with { X = 4 } };
shelf["ちび"] = shelf["ちび"] with { Size = 2 }; // 棚の見本を、後から 2 段に変える
Console.WriteLine($"写した雪だるま: {copies[0].Size} 段と {copies[1].Size} 段(棚の見本は {shelf["ちび"].Size} 段)");

SnowmanKind small = new SnowmanKind("ちび", 1);
List<PlacedSnowman> placed = new List<PlacedSnowman> { new PlacedSnowman(small, 1), new PlacedSnowman(small, 4) };
small.Size = 2; // 種類を、後から 2 段に変える
Console.WriteLine($"種類を指す雪だるま: {placed[0].Kind.Size} 段と {placed[1].Kind.Size} 段(種類は {small.Size} 段)");

record Snowman(string Name, int Size, int X);

class SnowmanKind
{
    public SnowmanKind(string name, int size)
    {
        Name = name;
        Size = size;
    }

    public string Name { get; }
    public int Size { get; set; }
}

class PlacedSnowman
{
    public PlacedSnowman(SnowmanKind kind, int x)
    {
        Kind = kind;
        X = x;
    }

    public SnowmanKind Kind { get; }
    public int X { get; }
}
