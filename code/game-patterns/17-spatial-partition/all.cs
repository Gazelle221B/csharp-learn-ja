// 16 × 16 マスの公園に、ハト h が 40 羽います。子どもが歩くと、近く(2 マス以内)のハトが飛び立ちます。
// 毎フレーム、子どもと 40 羽全部を比べて、近いハトを探します。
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
List<Pigeon> pigeons = new List<Pigeon>();
for (int y = 0; y < 16; y++)
{
    for (int x = 0; x < 16; x++)
    {
        if (park[y][x] == 'h') pigeons.Add(new Pigeon(x, y));
    }
}
(int X, int Y)[] steps = { (2, 3), (6, 5), (9, 9), (13, 12) }; // 子どもの位置(1 フレームに 1 つ)

int compared = 0;
for (int frame = 1; frame <= steps.Length; frame++)
{
    (int x, int y) = steps[frame - 1];
    List<Pigeon> near = new List<Pigeon>();
    foreach (Pigeon pigeon in pigeons)
    {
        compared++;
        if (pigeon.IsNear(x, y, 2)) near.Add(pigeon);
    }
    Console.WriteLine($"{frame}: 子ども ({x}, {y})  近いハト {string.Join(" ", near)}  比べた {pigeons.Count} 羽");
}
Console.WriteLine($"比べた回数の合計: {compared}");

class Pigeon
{
    public Pigeon(int x, int y)
    {
        X = x;
        Y = y;
    }

    public int X { get; }
    public int Y { get; }

    // 横の差と縦の差を 2 乗して足し、半径の 2 乗以下なら近い(円の中)
    public bool IsNear(int x, int y, int radius) =>
        (X - x) * (X - x) + (Y - y) * (Y - y) <= radius * radius;

    public override string ToString() => $"({X}, {Y})";
}
