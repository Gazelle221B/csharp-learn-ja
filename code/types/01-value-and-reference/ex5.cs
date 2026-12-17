var cells = new[]
{
    new Cell { Row = 1, Col = 4, Label = "入口" },
    new Cell { Row = 2, Col = 5, Label = "売店" },
    new Cell { Row = 3, Col = 6, Label = "出口" },
};

foreach (int index in new[] { 1, 3, 0, -1, 2 })
{
    bool ok = TryGetCell(cells, index, out Cell cell);
    Console.WriteLine($"{index}: {ok} {cell.Row}-{cell.Col} [{cell.Label}]");
}

bool TryGetCell(Cell[] source, int index, out Cell cell)
{
    if (index >= 0 && index < source.Length)
    {
        cell = source[index];
        return true;
    }
    cell = default;
    return false;
}

struct Cell
{
    public int Row;
    public int Col;
    public string? Label;
}
