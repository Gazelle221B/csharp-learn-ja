// 道の地図を読み、左上から表を順に埋めて道順を数えます。
// 標準入力: 1 行に、横に並ぶ交差点を書く。. は通れる、# は工事中。
List<string> map = [];
string? line;
while ((line = Console.ReadLine()) is not null)
{
    if (line.Length > 0)
    {
        map.Add(line);
    }
}
int rows = map.Count;
int cols = map[0].Length;
long[,] table = new long[rows, cols];

// 上の行から、各行は左から埋める。上と左のマスは、もう埋まっている
for (int r = 0; r < rows; r++)
{
    for (int c = 0; c < cols; c++)
    {
        if (map[r][c] == '#')
        {
            table[r, c] = 0;
        }
        else if (r == 0 && c == 0)
        {
            table[r, c] = 1; // 家の交差点
        }
        else
        {
            long fromUp = r > 0 ? table[r - 1, c] : 0;
            long fromLeft = c > 0 ? table[r, c - 1] : 0;
            table[r, c] = fromUp + fromLeft;
        }
    }
}

for (int r = 0; r < rows; r++)
{
    for (int c = 0; c < cols; c++)
    {
        string cell = map[r][c] == '#' ? "#" : $"{table[r, c]}";
        Console.Write($"{cell,4}"); // 4 文字の幅で右にそろえる
    }
    Console.WriteLine();
}
Console.WriteLine($"学校まで {table[rows - 1, cols - 1]} 通り");
