// 4 行 × 6 列の盤面です。
int rows = 4;
int columns = 6;
CellState[] states = new CellState[rows * columns];
int revealedCount = 0;

SetMine(23);
states[8] |= CellState.MarkedUnsure;
// 番号 16 と 17 は、地雷の隣なので数字も持っている
states[16] |= CellState.MarkedSure;
states[17] |= CellState.MarkedUnsure;
Reveal(0);
Show("番号 0 を開く");

// 印のあるセルと、公開済みのセルをもう一度選ぶ
Reveal(8);
Reveal(16);
Reveal(22);
Show("印と公開済みを選ぶ");

// 盤面を作り直し、数字のセルと地雷を開く
states = new CellState[rows * columns];
revealedCount = 0;
// 番号 13 は、四つの地雷の隣になる
SetMine(7);
SetMine(12);
SetMine(14);
SetMine(19);
Reveal(13);
// 番号 7 の地雷は、隣に地雷がないので数字は 0 のまま
Reveal(7);
// 番号 12 の地雷は、番号 19 の地雷の隣なので数字も持っている
Reveal(12);
// 開いた地雷をもう一度選んでも、公開した数は増えない
Reveal(12);
Show("数字と地雷を開く");

// 残った二つの地雷に印を付けて選ぶ。地雷でも、印があれば開かない
states[14] |= CellState.MarkedSure;
states[19] |= CellState.MarkedUnsure;
Reveal(14);
Reveal(19);
Show("印のある地雷を選ぶ");

void RevealCell(int index, Stack<int> stack)
{
    CellState state = states[index];
    CellState closed = CellState.MarkedSure | CellState.MarkedUnsure
        | CellState.Revealed;
    if ((state & closed) != 0) return;

    // 数字と地雷は、そのセルを開くところで広がりを止める
    if (state == CellState.Zero) stack.Push(index);
    states[index] = state | CellState.Revealed;
    revealedCount++;
}

void Reveal(int start)
{
    Stack<int> stack = new Stack<int>();
    RevealCell(start, stack);
    while (stack.Count > 0)
    {
        foreach (int next in Neighbors(stack.Pop())) RevealCell(next, stack);
    }
}

void SetMine(int index)
{
    states[index] |= CellState.Mine;
    foreach (int next in Neighbors(index)) states[next] += 1;
}

List<int> Neighbors(int index)
{
    int row = index / columns;
    int column = index % columns;
    int offset = (column & 1) == 0 ? 1 : -1;
    List<int> result = new List<int>();
    Add(row - 1, column);
    Add(row + 1, column);
    Add(row, column - 1);
    Add(row, column + 1);
    Add(row + offset, column - 1);
    Add(row + offset, column + 1);
    return result;

    void Add(int r, int c)
    {
        bool inside = r >= 0 && r < rows && c >= 0 && c < columns;
        if (inside) result.Add(r * columns + c);
    }
}

void Show(string title)
{
    Console.WriteLine(title);
    for (int row = rows - 1; row >= 0; row--)
    {
        string line = "";
        for (int column = 0; column < columns; column++)
            line += Symbol(states[row * columns + column]);
        Console.WriteLine(line);
    }
    int hidden = states.Length - revealedCount;
    Console.WriteLine($"公開 {revealedCount}、隠れ {hidden}");
}

static string Symbol(CellState state)
{
    if ((state & CellState.Revealed) != 0)
        return (state & CellState.Mine) != 0 ? "*" : $"{(int)state & 7}";
    if ((state & CellState.MarkedSure) != 0) return "+";
    return (state & CellState.MarkedUnsure) != 0 ? "?" : "#";
}

// 小さい 3 桁に 0 〜 6 の数字、その上の桁に印を入れます。
[Flags]
enum CellState
{
    Zero = 0, Mine = 8, Revealed = 16, MarkedSure = 32, MarkedUnsure = 64,
}
