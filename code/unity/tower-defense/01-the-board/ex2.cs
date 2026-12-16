// . は空、# は壁、G は目的地です。上の行から書きます。
ShowPaths("目的地が一つ", new[]
{
    ".....",
    ".###.",
    ".#G..",
    ".....",
});
ShowPaths("目的地が二つ", new[]
{
    "G....",
    "..#..",
    "..#..",
    "....G",
});
ShowPaths("左下を閉じる", new[]
{
    "G....",
    ".....",
    "#....",
    ".#...",
});

static bool FindPaths(GameTile[] tiles)
{
    Queue<GameTile> frontier = new Queue<GameTile>();
    foreach (GameTile tile in tiles)
    {
        tile.Distance = int.MaxValue;
        tile.NextOnPath = null;
        if (!tile.IsDestination) continue;
        tile.Distance = 0;
        frontier.Enqueue(tile);
    }

    while (frontier.Count > 0)
    {
        GameTile tile = frontier.Dequeue();
        foreach (GameTile? neighbor in NeighborsOf(tile))
        {
            if (neighbor == null || neighbor.HasPath) continue;
            neighbor.Distance = tile.Distance + 1;
            // 探す向きとは逆に、目的地へ戻る向きを覚える
            neighbor.NextOnPath = tile;
            if (!neighbor.IsWall) frontier.Enqueue(neighbor);
        }
    }

    foreach (GameTile tile in tiles)
    {
        if (!tile.HasPath) return false;
    }
    return true;
}

static GameTile?[] NeighborsOf(GameTile tile)
{
    // 列と行の和が奇数か偶数かで、調べる順を変える
    if ((tile.X + tile.Y) % 2 != 0)
        return new[] { tile.North, tile.South, tile.East, tile.West };
    return new[] { tile.West, tile.East, tile.South, tile.North };
}

static void ShowPaths(string title, string[] map)
{
    int width = map[0].Length;
    int height = map.Length;
    GameTile[] tiles = CreateTiles(map, width, height);
    Console.WriteLine(title);
    if (!FindPaths(tiles))
    {
        Console.WriteLine("道のないタイルがある");
        return;
    }
    for (int y = height - 1; y >= 0; y--)
    {
        string line = "";
        for (int x = 0; x < width; x++)
        {
            GameTile tile = tiles[y * width + x];
            line += Arrow(tile) + tile.Distance + (tile.IsWall ? "#" : " ");
        }
        Console.WriteLine(line.TrimEnd());
    }
}

static string Arrow(GameTile tile)
{
    GameTile? next = tile.NextOnPath;
    if (next == null) return "◎";
    if (next == tile.North) return "↑";
    if (next == tile.South) return "↓";
    return next == tile.East ? "→" : "←";
}

static GameTile[] CreateTiles(string[] map, int width, int height)
{
    GameTile[] tiles = new GameTile[width * height];
    for (int i = 0; i < tiles.Length; i++)
    {
        int x = i % width;
        int y = i / width;
        char symbol = map[height - 1 - y][x];
        GameTile tile = new GameTile
        {
            X = x, Y = y, IsWall = symbol == '#', IsDestination = symbol == 'G',
        };
        tiles[i] = tile;
        if (x > 0)
        {
            tile.West = tiles[i - 1];
            tiles[i - 1].East = tile;
        }
        if (y > 0)
        {
            tile.South = tiles[i - width];
            tiles[i - width].North = tile;
        }
    }
    return tiles;
}

class GameTile
{
    public int X, Y;
    public bool IsWall, IsDestination;
    public GameTile? North, East, South, West;

    public int Distance = int.MaxValue;
    public GameTile? NextOnPath;
    public bool HasPath => Distance != int.MaxValue;
}
