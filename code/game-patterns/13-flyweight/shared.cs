// 種類ごとに変わらない値(名前・絵・速さ)を FishKind に分け、種類ごとに 1 つだけ作ります。
// 魚は、自分だけの値(位置 X)と、FishKind への参照だけを持ちます。
FishKind medaka = new FishKind("メダカ", 'm', "......<o>......", 2);
FishKind goldfish = new FishKind("金魚", 'G', "..__.<(o)>..~~.", 1);

List<Fish> tank = new List<Fish>();
for (int i = 0; i < 80; i++) tank.Add(new Fish(medaka, i % 12));
for (int i = 0; i < 20; i++) tank.Add(new Fish(goldfish, i % 12));

int letters = 0;
foreach (FishKind kind in new[] { medaka, goldfish }) letters += kind.Picture.Dots.Length;

Console.WriteLine($"魚 {tank.Count} 匹(メダカ 80・金魚 20)");
Console.WriteLine($"作った絵: {Picture.Made} 枚");
Console.WriteLine($"絵の文字の合計: {letters}");
Console.WriteLine($"1 匹目と 2 匹目のメダカは同じ絵を指す: {tank[0].Kind.Picture == tank[1].Kind.Picture}");

// 位置は 1 匹ずつ違います。3 匹だけを幅 12 の水槽で 3 フレーム泳がせます。
Fish[] three = { new Fish(medaka, 0), new Fish(medaka, 4), new Fish(goldfish, 8) };
for (int frame = 1; frame <= 3; frame++)
{
    foreach (Fish fish in three) fish.Swim(12);
    Console.WriteLine($"{frame}: {Draw(three, 12)}");
}

// 魚のいる所に種類の記号を置き、ほかは . で描きます。
string Draw(Fish[] fishes, int width)
{
    char[] line = new string('.', width).ToCharArray();
    foreach (Fish fish in fishes) line[fish.X] = fish.Kind.Mark;
    return new string(line);
}

class Picture
{
    public static int Made;

    public Picture(string rows)
    {
        Made++;
        Dots = rows.ToCharArray();
    }

    public char[] Dots { get; }
}

// 種類ごとに 1 つだけ作り、同じ種類の魚みんなで分け合います。
class FishKind
{
    public FishKind(string name, char mark, string rows, int speed)
    {
        Name = name;
        Mark = mark;
        Picture = new Picture(rows);
        Speed = speed;
    }

    public string Name { get; }
    public char Mark { get; }
    public Picture Picture { get; }
    public int Speed { get; }
}

class Fish
{
    public Fish(FishKind kind, int x)
    {
        Kind = kind;
        X = x;
    }

    public FishKind Kind { get; } // 分け合う物への参照
    public int X { get; private set; } // 自分だけの値

    public void Swim(int width) => X = (X + Kind.Speed) % width;
}
