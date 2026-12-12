// 区画の大きさは 4 マスです。子どもは (4, 2) に立ったまま、ハトが 1 羽だけ、
// (15, 1) から 1 フレームに 3 マスずつ左へ歩きます。歩いたとき、区画の一覧を移すのを忘れると……
foreach (bool update in new[] { false, true })
{
    Console.WriteLine(update ? "歩くたびに区画を移す" : "区画を移さない");
    Grid grid = new Grid(4);
    Pigeon walker = new Pigeon(15, 1);
    grid.Add(walker);
    for (int frame = 1; frame <= 4; frame++)
    {
        int newX = walker.X - 3;
        if (update) grid.Move(walker, newX, walker.Y);
        else walker.X = newX; // 位置だけ変えて、区画の一覧はそのまま
        List<Pigeon> near = grid.FindNear(4, 2, 2).Near;
        string found = near.Count == 0 ? "なし" : string.Join(" ", near);
        Console.WriteLine($"  {frame}: ハト ({walker.X}, {walker.Y})  いる区画 {grid.KeyOf(walker.X, walker.Y)}・入っている一覧 {grid.ListOf(walker)}  近いハト {found}");
    }
}

class Grid
{
    readonly int size;
    readonly Dictionary<(int, int), List<Pigeon>> cells = new Dictionary<(int, int), List<Pigeon>>();

    public Grid(int size) => this.size = size;

    public int CellOf(int position) => position / size;

    public (int, int) KeyOf(int x, int y) => (CellOf(x), CellOf(y));

    // ハトが入っている一覧の区画を探します(確かめるためだけに使います)。
    public (int, int) ListOf(Pigeon pigeon) => cells.First(cell => cell.Value.Contains(pigeon)).Key;

    public void Add(Pigeon pigeon)
    {
        (int, int) key = (CellOf(pigeon.X), CellOf(pigeon.Y));
        if (!cells.ContainsKey(key)) cells[key] = new List<Pigeon>();
        cells[key].Add(pigeon);
    }

    // 区画が変わるときだけ、前の区画の一覧から外して、新しい区画の一覧に入れます。
    public void Move(Pigeon pigeon, int x, int y)
    {
        (int, int) before = (CellOf(pigeon.X), CellOf(pigeon.Y));
        (int, int) after = (CellOf(x), CellOf(y));
        pigeon.X = x;
        pigeon.Y = y;
        if (before == after) return;
        cells[before].Remove(pigeon);
        Add(pigeon);
    }

    public (List<Pigeon> Near, int Cells, int Compared) FindNear(int x, int y, int radius)
    {
        List<Pigeon> near = new List<Pigeon>();
        int visited = 0;
        int compared = 0;
        for (int cy = CellOf(Math.Max(0, y - radius)); cy <= CellOf(Math.Min(15, y + radius)); cy++)
        {
            for (int cx = CellOf(Math.Max(0, x - radius)); cx <= CellOf(Math.Min(15, x + radius)); cx++)
            {
                visited++;
                if (!cells.TryGetValue((cx, cy), out List<Pigeon>? list)) continue;
                foreach (Pigeon pigeon in list)
                {
                    compared++;
                    if (pigeon.IsNear(x, y, radius)) near.Add(pigeon);
                }
            }
        }
        return (near, visited, compared);
    }
}

class Pigeon
{
    public Pigeon(int x, int y)
    {
        X = x;
        Y = y;
    }

    public int X { get; set; }
    public int Y { get; set; }

    public bool IsNear(int x, int y, int radius) =>
        (X - x) * (X - x) + (Y - y) * (Y - y) <= radius * radius;

    public override string ToString() => $"({X}, {Y})";
}
