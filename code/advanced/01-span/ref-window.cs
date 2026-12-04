int[] counts = [2, 4, 6];
var window = new CountWindow(counts.AsSpan(1));
Console.WriteLine($"窓の合計: {window.Total()}");

ref struct CountWindow
{
    private Span<int> values;

    public CountWindow(Span<int> values)
    {
        this.values = values;
    }

    public int Total()
    {
        int total = 0;
        foreach (int value in values)
        {
            total += value;
        }
        return total;
    }
}
