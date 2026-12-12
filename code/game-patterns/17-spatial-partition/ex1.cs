// 8 × 8 マスの広場のハトを、4 × 4 マスの区画に分けて入れます。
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
foreach ((int, int) key in new[] { (0, 0), (1, 0), (0, 1), (1, 1) })
{
    Console.WriteLine($"区画 {key}: {string.Join(" ", grid.In(key))}");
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

    public List<Pigeon> In((int, int) key) => cells.TryGetValue(key, out List<Pigeon>? list) ? list : new List<Pigeon>();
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

    public override string ToString() => $"({X}, {Y})";
}
