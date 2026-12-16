// 横 3、縦 2 の盤面です。右端の列には、まだタイルがありません。
int columns = 3;
int rows = 2;
bool[] created = new bool[columns * rows];
Connection[] connections = new Connection[created.Length * 4];

// 行、列、橋の両端。番号は 2 個ずつで橋 1 本になる
SetTile(0, 0, new[] { 0, 3, 1, 5, 2, 7, 4, 6 });
SetTile(0, 1, new[] { 0, 2, 1, 6, 3, 4, 5, 7 });
SetTile(1, 0, new[] { 0, 5, 1, 2, 3, 6, 4, 7 });
SetTile(1, 1, new[] { 0, 6, 1, 4, 2, 5, 3, 7 });

Walk("白", new Walker { Row = 1, Column = 1, Anchor = 5 });
Walk("赤", new Walker { Row = 1, Column = 1, Anchor = 1 });
Walk("青", new Walker { Row = 1, Column = 0, Anchor = 0 });
Walk("緑", new Walker { Row = 1, Column = 1, Anchor = 0 });
Walk("黄", new Walker { Row = 0, Column = 0, Anchor = 7 });
Walk("紫", new Walker { Row = 1, Column = 1, Anchor = 6 });

// 呼び出した側の walker を動かすので、ref を付けて受け取る
bool TryMoveThroughTile(ref Walker walker)
{
    // 一つのマスの橋は、first から 4 本続けて入っている
    int first = (walker.Row * columns + walker.Column) * 4;
    for (int i = first; i < first + 4; i++)
    {
        Connection c = connections[i];
        if (c.A != walker.Anchor && c.B != walker.Anchor) continue;
        if (c.Visited) return false;

        c.Visited = true;
        // c はコピーなので、書き戻さないと次の人も渡れてしまう
        connections[i] = c;
        walker.Length++;
        walker.Anchor = c.A == walker.Anchor ? c.B : c.A;
        return StepToAdjacentTile(ref walker);
    }
    return false;
}

bool StepToAdjacentTile(ref Walker walker)
{
    int exit = walker.Anchor;
    if (exit < 2) walker.Row++;
    else if (exit < 4) walker.Column++;
    else if (exit < 6) walker.Row--;
    else walker.Column--;
    // 上下の出口なら 5 から、左右の出口なら 9 から引く
    walker.Anchor = exit < 2 || exit == 4 || exit == 5 ? 5 - exit : 9 - exit;
    return Contains(walker);
}

bool Contains(Walker walker) =>
    walker.Row >= 0 && walker.Row < rows
    && walker.Column >= 0 && walker.Column < columns;

void Walk(string name, Walker walker)
{
    string result = "止まらない";
    // 書き間違えても終わるように、回数に上限を付ける
    for (int step = 0; step < 20; step++)
    {
        if (!created[walker.Row * columns + walker.Column])
        {
            result = "空のマスに到着";
            break;
        }
        if (!TryMoveThroughTile(ref walker))
        {
            result = Contains(walker) ? "使用済みで停止" : "盤の外で停止";
            break;
        }
    }
    Console.WriteLine($"{name}: {walker.Length} 点");
    Console.WriteLine($"  {result}");
}

void SetTile(int row, int column, int[] anchors)
{
    int tile = row * columns + column;
    created[tile] = true;
    for (int i = 0; i < 4; i++)
    {
        connections[tile * 4 + i] =
            new Connection { A = anchors[i * 2], B = anchors[i * 2 + 1] };
    }
}

struct Connection
{
    public int A, B;
    public bool Visited;
}

struct Walker
{
    public int Row, Column, Anchor, Length;
}
