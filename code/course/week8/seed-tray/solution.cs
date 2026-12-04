if (!int.TryParse(Console.ReadLine(), out int capacity)
    || capacity < 1 || capacity > 100
    || !int.TryParse(Console.ReadLine(), out int first) || first < 0 || first > 100
    || !int.TryParse(Console.ReadLine(), out int second) || second < 0 || second > 100)
{
    Console.WriteLine("入力エラー");
    return;
}
SeedTray tray = new SeedTray(capacity);
int extra = tray.Add(first);
extra += tray.Add(second);
Console.WriteLine($"入った苗{tray.Count}株");
Console.WriteLine($"あまった苗{extra}株");

class SeedTray
{
    public int Capacity { get; }
    public int Count { get; private set; }

    public SeedTray(int capacity)
    {
        Capacity = capacity;
    }

    public int Add(int amount)
    {
        int accepted = Math.Min(amount, Capacity - Count);
        Count += accepted;
        return amount - accepted;
    }
}
