var floor1 = new[]
{
    new Cell { Row = 1, Col = 4, Label = "入口" },
    new Cell { Row = 2, Col = 9, Label = "売店" },
    new Cell { Row = 7, Col = 3, Label = "出口" },
};
var floor2 = new[]
{
    new Cell { Row = 5, Col = 8, Label = "受付" },
    new Cell { Row = 6, Col = 2, Label = "階段" },
};

Show(floor1, new[] { 1, 3, 0, -1, 2, 4, -2 });
Show(floor2, new[] { 1, 2 });

void Show(Cell[] cells, int[] indexes)
{
    Console.WriteLine($"長さ {cells.Length}");
    foreach (int index in indexes)
    {
        bool ok = TryGetCell(cells, index, out Cell cell);
        Console.WriteLine($"{index}: {ok} {cell.Row}-{cell.Col} [{cell.Label}] null か: {cell.Label is null}");
    }
}

// TODO: index が配列の範囲内なら、その要素を cell に入れて true を返す。
//       範囲外なら、cell に Cell の既定値を入れて false を返す。
bool TryGetCell(Cell[] source, int index, out Cell cell)
{
    cell = source[0];   // 仮の値
    return false;
}

struct Cell
{
    public int Row;
    public int Col;
    public string? Label;
}
