Thing? board = new Thing("案内板");
board.Remove();

Console.WriteLine($"board == null: {board == null}");
Console.WriteLine($"board is null: {board is null}");
try
{
    Console.WriteLine(board?.Name ?? "案内板なし");
}
catch (InvalidOperationException error)
{
    Console.WriteLine($"?. の先へ進んで失敗: {error.Message}");
}

// 片付けた物を「null と等しい」と答える、Unity の物のまね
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
