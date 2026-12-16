// 横 4、縦 3 の迷路です。どのマスも、初めは通路のない 0 です。
int sizeX = 4;
int sizeY = 3;
int[] cells = new int[sizeX * sizeY];

Open(5, 0);
Show("番号 5 の北を開ける");
Open(5, 1);
Open(5, 2);
Open(5, 3);
Show("東・南・西も開ける");
// 番号 9 の南は、もう開いている。番号 3 の東は盤面の外
Open(9, 2);
Open(3, 1);
Show("同じ通路と盤面の端");

void Open(int index, int direction)
{
    int neighbor = Neighbor(index, direction);
    if (neighbor < 0) return;
    cells[index] |= 1 << direction;
    // 隣から見ると、今のマスは反対の方向にある
    cells[neighbor] |= 1 << ((direction + 2) % 4);
}

// 隣の番号を返す。盤面の外なら -1
int Neighbor(int index, int direction)
{
    int x = index % sizeX;
    int y = index / sizeX;
    if (direction == 0) y++;
    else if (direction == 1) x++;
    else if (direction == 2) y--;
    else x--;
    bool inside = x >= 0 && x < sizeX && y >= 0 && y < sizeY;
    return inside ? y * sizeX + x : -1;
}

void Show(string title)
{
    Console.WriteLine(title);
    for (int y = sizeY - 1; y >= 0; y--)
    {
        string line = $"行 {y}:";
        for (int x = 0; x < sizeX; x++) line += $" {cells[y * sizeX + x]}";
        Console.WriteLine(line);
    }
}
