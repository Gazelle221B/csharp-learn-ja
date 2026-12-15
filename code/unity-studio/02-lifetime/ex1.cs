var hall = new Thing("展示室");
var boards = new List<Thing?> { new("入口"), hall, null, new("出口") };
hall.Remove();

foreach (Thing? board in boards)
{
    if (board == null) continue;
    Console.WriteLine($"{board.Name} を光らせる");
}
boards.RemoveAll(board => board == null);
Console.WriteLine($"名簿に残った数 {boards.Count}");

class Thing(string name)
{
    bool removed;
    public void Remove() => removed = true;
    public string Name => removed
        ? throw new InvalidOperationException("もう片付けた物です")
        : name;

    public static bool operator ==(Thing? a, Thing? b) =>
        a is null ? b is null || b.removed
        : b is null ? a.removed
        : ReferenceEquals(a, b);
    public static bool operator !=(Thing? a, Thing? b) => !(a == b);
    public override bool Equals(object? other) =>
        ReferenceEquals(this, other);
    public override int GetHashCode() => name.GetHashCode();
}
