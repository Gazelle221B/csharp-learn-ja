Show("3 つのゾーン", new CompositeSpawnZone(3, 0), 5);
Show("2 番から続ける", new CompositeSpawnZone(3, 2), 4);
Show("2 つのゾーン", new CompositeSpawnZone(2, 1), 3);
Show("ゾーンが 1 つだけ", new CompositeSpawnZone(1, 0), 3);

static void Show(string title, CompositeSpawnZone zone, int count)
{
    string line = "使う:";
    for (int i = 0; i < count; i++) line += $" {zone.NextIndex()}";
    Console.WriteLine(title);
    Console.WriteLine(line);
    Console.WriteLine($"保存する番号: {zone.NextSequentialIndex}");
}

class CompositeSpawnZone
{
    readonly int zoneCount;
    int nextSequentialIndex;

    public int NextSequentialIndex => nextSequentialIndex;

    public CompositeSpawnZone(int zoneCount, int nextSequentialIndex)
    {
        this.zoneCount = zoneCount;
        this.nextSequentialIndex = nextSequentialIndex;
    }

    public int NextIndex()
    {
        int index = nextSequentialIndex++;
        if (nextSequentialIndex >= zoneCount) nextSequentialIndex = 0;
        return index;
    }
}
