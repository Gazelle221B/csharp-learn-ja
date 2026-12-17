Console.WriteLine("[単純な形の工場]");
ShapeFactory simple = new ShapeFactory();
Set(simple, 0);
Set(simple, 1);
Set(simple, 0);

Console.WriteLine("[複合シェイプの工場]");
ShapeFactory composite = new ShapeFactory();
Set(composite, int.MinValue);
Set(composite, 2);
Set(composite, int.MinValue);
Set(composite, 1);

Console.WriteLine("[負の番号を使う工場]");
ShapeFactory negative = new ShapeFactory();
Set(negative, -1);
Set(negative, 3);

static void Set(ShapeFactory factory, int value)
{
    Console.WriteLine($"{Name(value)}を入れる");
    factory.FactoryId = value;
    Console.WriteLine($"  今: {Name(factory.FactoryId)}");
}

// int.MinValue は番号ではなく、まだ決まっていない印として使う
static string Name(int id) => id == int.MinValue
    ? "未設定の印" : FormattableString.Invariant($"{id} 番");

class ShapeFactory
{
    int factoryId = int.MinValue;

    public int FactoryId
    {
        get => factoryId;
        set
        {
            // 印を入れ直せると、もう一度番号を変えられてしまう
            bool canSet = factoryId == int.MinValue && value != int.MinValue;

            if (canSet) factoryId = value;
            else LogError();
        }
    }

    static void LogError() => Console.WriteLine("  変えられません");
}
