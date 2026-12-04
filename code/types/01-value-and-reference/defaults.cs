// default は「その型のゼロ値」。値型は 0 / false、参照型は null。
int i = default;
bool b = default;
double d = default;
string? s = default;
Console.WriteLine($"int={i}, bool={b}, double={d}, string は null か: {s is null}");

var cell = default(Cell);   // struct のすべてのフィールドが既定値になる
string label = "(null)";
if (cell.Label != null)
{
    label = cell.Label;
}
Console.WriteLine($"Cell: Row={cell.Row}, Col={cell.Col}, Label={label}");

var cells = new Cell[3];    // 配列の要素も既定値で埋まる
Console.WriteLine($"配列の先頭: Row={cells[0].Row}");

var names = new string?[2]; // 参照型の配列は null で埋まる
Console.WriteLine($"names[0] は null か: {names[0] is null}");

struct Cell
{
    public int Row;
    public int Col;
    public string? Label;
}
