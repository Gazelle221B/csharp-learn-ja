// 区画で近いハトを探す FindNear の、調べる区画の範囲を決めます。
// 子どもの周りの四角(x - r から x + r、y - r から y + r)に重なる区画を、全部調べます。
string[] square =
{
    "h......h",
    "..h.....",
    ".....h..",
    "........",
    ".h......",
    "....h.h.",
    "........",
    "..h....h",
};
Grid grid = new Grid(4);
for (int y = 0; y < 8; y++)
{
    for (int x = 0; x < 8; x++)
    {
        if (square[y][x] == 'h') grid.Add(new Pigeon(x, y));
    }
}
foreach ((int x, int y) in new[] { (1, 1), (4, 3), (6, 6) })
{
    (List<Pigeon> near, int cells) = grid.FindNear(x, y, 2);
    string found = near.Count == 0 ? "なし" : string.Join(" ", near);
    Console.WriteLine($"子ども ({x}, {y}): 調べた区画 {cells}  近いハト {found}");
}

class Grid
{
    readonly int size;
    readonly Dictionary<(int, int), List<Pigeon>> cells = new Dictionary<(int, int), List<Pigeon>>();

    public Grid(int size) => this.size = size;

    public int CellOf(int position) => position / size;

    public void Add(Pigeon pigeon)
    {
        (int, int) key = (CellOf(pigeon.X), CellOf(pigeon.Y));
        if (!cells.ContainsKey(key)) cells[key] = new List<Pigeon>();
        cells[key].Add(pigeon);
    }

    public (List<Pigeon> Near, int Cells) FindNear(int x, int y, int radius)
    {
        List<Pigeon> near = new List<Pigeon>();
        int visited = 0;
        // 広場の外(0 より小さい・7 より大きい)は、0 と 7 にそろえる
        int left = CellOf(Math.Max(0, x - radius));
        int right = CellOf(Math.Min(7, x + radius));
        int top = CellOf(Math.Max(0, y - radius));
        int bottom = CellOf(Math.Min(7, y + radius));
        for (int cy = top; cy <= bottom; cy++)
        {
            for (int cx = left; cx <= right; cx++)
            {
                visited++;
                if (!cells.TryGetValue((cx, cy), out List<Pigeon>? list)) continue;
                foreach (Pigeon pigeon in list)
                {
                    if (pigeon.IsNear(x, y, radius)) near.Add(pigeon);
                }
            }
        }
        return (near.OrderBy(pigeon => pigeon.Y).ThenBy(pigeon => pigeon.X).ToList(), visited);
    }
}

class Pigeon
{
    public Pigeon(int x, int y)
    {
        X = x;
        Y = y;
    }

    public int X { get; }
    public int Y { get; }

    public bool IsNear(int x, int y, int radius) =>
        (X - x) * (X - x) + (Y - y) * (Y - y) <= radius * radius;

    public override string ToString() => $"({X}, {Y})";
}
