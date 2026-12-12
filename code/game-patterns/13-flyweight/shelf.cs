// 種類を、要るときに作る棚 KindShelf を用意します。
// 同じ名前を頼まれたら、前に作った種類をそのまま返します。
KindShelf shelf = new KindShelf();
shelf.AddRecipe("メダカ", 'm', "......<o>......", 2);
shelf.AddRecipe("金魚", 'G', "..__.<(o)>..~~.", 1);
shelf.AddRecipe("エビ", 'e', "....._/)>......", 1); // この水槽では使わない

List<Fish> tank = new List<Fish>();
for (int i = 0; i < 80; i++) tank.Add(new Fish(shelf.Get("メダカ"), i % 12));
for (int i = 0; i < 20; i++) tank.Add(new Fish(shelf.Get("金魚"), i % 12));

Console.WriteLine($"棚に頼んだ回数: {shelf.Asked}");
Console.WriteLine($"作った種類: {shelf.Made.Count}({string.Join("・", shelf.Made)})");
Console.WriteLine($"エビを作ったか: {shelf.Made.Contains("エビ")}");

class KindShelf
{
    // 作り方(まだ作っていない種類の材料)と、作り終えた種類の 2 つの辞書を持ちます。
    readonly Dictionary<string, (char Mark, string Rows, int Speed)> recipes =
        new Dictionary<string, (char Mark, string Rows, int Speed)>();
    readonly Dictionary<string, FishKind> kinds = new Dictionary<string, FishKind>();

    public int Asked { get; private set; }
    public List<string> Made { get; } = new List<string>();

    public void AddRecipe(string name, char mark, string rows, int speed) => recipes[name] = (mark, rows, speed);

    public FishKind Get(string name)
    {
        Asked++;
        if (kinds.TryGetValue(name, out FishKind? kind)) return kind; // 作ってあれば、それを返す
        (char Mark, string Rows, int Speed) recipe = recipes[name];
        kind = new FishKind(name, recipe.Mark, recipe.Rows, recipe.Speed);
        kinds[name] = kind;
        Made.Add(name);
        return kind;
    }
}

class FishKind
{
    public FishKind(string name, char mark, string rows, int speed)
    {
        Name = name;
        Mark = mark;
        Dots = rows.ToCharArray();
        Speed = speed;
    }

    public string Name { get; }
    public char Mark { get; }
    public char[] Dots { get; }
    public int Speed { get; }
}

class Fish
{
    public Fish(FishKind kind, int x)
    {
        Kind = kind;
        X = x;
    }

    public FishKind Kind { get; }
    public int X { get; private set; }
}
