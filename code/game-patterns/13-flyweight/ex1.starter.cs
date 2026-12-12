// 棚 KindShelf の Get を書き、同じ名前の種類を 2 回目からは作らずに返すようにします。TODO を書いてください。
KindShelf shelf = new KindShelf();
shelf.AddRecipe("メダカ", 'm', 2);
shelf.AddRecipe("金魚", 'G', 1);
shelf.AddRecipe("エビ", 'e', 1);

string order = "mmmGmmeGmm"; // 水槽に入れる順
List<Fish> tank = new List<Fish>();
foreach (char mark in order)
{
    string name = mark == 'm' ? "メダカ" : mark == 'G' ? "金魚" : "エビ";
    tank.Add(new Fish(shelf.Get(name)));
}

Console.WriteLine($"魚 {tank.Count} 匹、棚に頼んだ回数 {shelf.Asked}");
Console.WriteLine($"作った種類: {string.Join("・", shelf.Made)}");

class KindShelf
{
    readonly Dictionary<string, (char Mark, int Speed)> recipes = new Dictionary<string, (char Mark, int Speed)>();
    readonly Dictionary<string, FishKind> kinds = new Dictionary<string, FishKind>();

    public int Asked { get; private set; }
    public List<string> Made { get; } = new List<string>();

    public void AddRecipe(string name, char mark, int speed) => recipes[name] = (mark, speed);

    public FishKind Get(string name)
    {
        Asked++;
        // TODO: kinds に name の種類があれば、それを返す(TryGetValue を使う)
        (char Mark, int Speed) recipe = recipes[name];
        FishKind kind = new FishKind(name, recipe.Mark, recipe.Speed);
        // TODO: 作った種類を kinds に入れる
        Made.Add(name);
        return kind;
    }
}

class FishKind
{
    public FishKind(string name, char mark, int speed)
    {
        Name = name;
        Mark = mark;
        Speed = speed;
    }

    public string Name { get; }
    public char Mark { get; }
    public int Speed { get; }
}

class Fish
{
    public Fish(FishKind kind) => Kind = kind;
    public FishKind Kind { get; }
}
