// 公園を 4 × 4 マスの区画に分け、ハトを、いる区画の一覧に入れておきます。
// 子どもの周り(2 マス以内)に重なる区画だけを調べます。
string[] park =
{
    ".h......h.....h.",
    "....h.......h...",
    "..h.....h.......",
    "h.....h....h..h.",
    "...h.......h....",
    ".....h..h.....h.",
    "..h.......h.h...",
    "......h......h..",
    ".h.........h....",
    "....h...h.h.....",
    "..........h...h.",
    "..h....h........",
    ".....h......h..h",
    "h.........h.....",
    "...h....h....h..",
    ".......h......h.",
};
Grid grid = new Grid(4);
for (int y = 0; y < 16; y++)
{
    for (int x = 0; x < 16; x++)
    {
        if (park[y][x] == 'h') grid.Add(new Pigeon(x, y));
    }
}
(int X, int Y)[] steps = { (2, 3), (6, 5), (9, 9), (13, 12) };

int compared = 0;
for (int frame = 1; frame <= steps.Length; frame++)
{
    (int x, int y) = steps[frame - 1];
    (List<Pigeon> near, int cells, int count) = grid.FindNear(x, y, 2);
    compared += count;
    Console.WriteLine($"{frame}: 子ども ({x}, {y})  近いハト {string.Join(" ", near)}  調べた区画 {cells}・比べた {count} 羽");
}
Console.WriteLine($"比べた回数の合計: {compared}");

class Grid
{
    readonly int size; // 1 区画の大きさ(マス)
    readonly Dictionary<(int, int), List<Pigeon>> cells = new Dictionary<(int, int), List<Pigeon>>();

    public Grid(int size) => this.size = size;

    // マスの位置から区画の番号を出します。大きさ 4 なら、0〜3 が区画 0、4〜7 が区画 1……
    public int CellOf(int position) => position / size;

    public void Add(Pigeon pigeon)
    {
        (int, int) key = (CellOf(pigeon.X), CellOf(pigeon.Y));
        if (!cells.ContainsKey(key)) cells[key] = new List<Pigeon>();
        cells[key].Add(pigeon);
    }

    // 子どもの周りの四角(左上 x - r, y - r から右下 x + r, y + r)に重なる区画だけを調べます。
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
        // 上の行から、同じ行は左から並べます(all.cs と同じ順)
        return (near.OrderBy(pigeon => pigeon.Y).ThenBy(pigeon => pigeon.X).ToList(), visited, compared);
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
