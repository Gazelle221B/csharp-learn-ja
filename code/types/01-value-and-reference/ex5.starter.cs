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
