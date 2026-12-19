// 列、行、標高
HexCell a = new HexCell("A", 0, 0, 0), b = new HexCell("B", 1, 0, 1);
HexCell c = new HexCell("C", 1, 1, 2), d = new HexCell("D", 2, 0, -1);
d.IsUnderwater = true;
string state = "";
HexUnit red = new HexUnit("赤", 90), blue = new HexUnit("青", 180);

Place(red, a);
Place(blue, c);
Move(red, b);
Move(red, c);
Move(red, d);
Move(red, null);
Move(red, b);
Place(red, b);
Place(red, c);
Place(red, null);
Move(blue, a);

Raise(b, 3);
Raise(a, -2);
Raise(c, 4);
Move(red, c);
Remove(red);
Raise(c, 1);
Remove(red);
Move(blue, c);

// 行き先を調べてから移す
void Move(HexUnit unit, HexCell cell)
{
    bool valid = unit.IsValidDestination(cell);
    if (valid) unit.Location = cell;
    string result = valid ? "移す" : "入れない";
    Show($"{unit.Name} を {cell?.Name ?? "なし"} へ {result}");
}

// 編集で、じかに置く
void Place(HexUnit unit, HexCell cell)
{
    string result = "置く";
    try
    {
        unit.Location = cell;
    }
    catch (ArgumentException)
    {
        result = "置けない";
    }
    Show($"{unit.Name} を {cell?.Name ?? "なし"} に {result}");
}

void Raise(HexCell cell, int elevation)
{
    cell.Elevation = elevation;
    Show(FormattableString.Invariant($"{cell.Name} の標高を {elevation} に"));
}

void Remove(HexUnit unit)
{
    unit.ReleaseLocation();
    Show($"{unit.Name} を取り除く");
}

void Show(string name)
{
    string line = "";
    foreach (HexCell cell in new[] { a, b, c, d })
        line += $"{cell.Name}:{cell.Unit?.Name ?? "空"} ";
    line = line.TrimEnd();
    foreach (HexUnit unit in new[] { red, blue })
    {
        line += $"\n{unit.Name} {unit.Location?.Name ?? "盤の外"}";
        Vector3 p = unit.Position;
        // 小数点や負の符号が、環境で変わらないようにする
        if (unit.Location != null)
            line += FormattableString.Invariant(
                $" {p.X:F1},{p.Y:F0},{p.Z:F0} {unit.Orientation}度");
    }
    Console.WriteLine($"[{name}]");
    Console.WriteLine(line == state ? "変わらない" : line);
    state = line;
}

class HexCell
{
    public readonly string Name;
    readonly int column, row;
    int elevation;
    public bool IsUnderwater;
    // このセルにいる駒。いなければ null
    public HexUnit Unit;

    public HexCell(string name, int column, int row, int elevation)
    {
        Name = name;
        this.column = column;
        this.row = row;
        this.elevation = elevation;
    }

    public int Elevation
    {
        get => elevation;
        set
        {
            elevation = value;
            if (Unit != null) Unit.ValidateLocation();
        }
    }

    public Vector3 Position => new Vector3(
        (column + row * 0.5f - row / 2) * 17.320508f, elevation * 3, row * 15);
}

class HexUnit
{
    public readonly string Name;
    public float Orientation;
    public Vector3 Position;
    HexCell location;

    public HexUnit(string name, float orientation)
    {
        Name = name;
        Orientation = orientation;
    }

    public HexCell Location
    {
        get => location;
        set
        {
            if (value == null || value.Unit != null && value.Unit != this)
                throw new ArgumentException("駒を置けません");
            if (location != null) location.Unit = null;
            location = value;
            location.Unit = this;
            ValidateLocation();
        }
    }

    public bool IsValidDestination(HexCell cell)
    {
        return cell != null && !cell.IsUnderwater && cell.Unit == null;
    }

    public void ValidateLocation()
    {
        if (location != null) Position = location.Position;
    }

    // 駒を盤から取り除く。二度呼んでもよい
    public void ReleaseLocation()
    {
        if (location != null) location.Unit = null;
        location = null;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z);
