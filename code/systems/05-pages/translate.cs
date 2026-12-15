const int PageSize = 16;
// ページ番号 → 主記憶の枠の番号。表はプロセスごとに別に持つ
var tableA = new Dictionary<int, int> { [0] = 3, [1] = 0, [3] = 1 };
var tableB = new Dictionary<int, int> { [0] = 2 };

Look("A", tableA, 5);
Look("A", tableA, 20);
Look("A", tableA, 50);
Look("B", tableB, 5);
Look("A", tableA, 37);

void Look(string name, Dictionary<int, int> table, int address)
{
    int page = address / PageSize;
    int offset = address % PageSize;
    if (table.TryGetValue(page, out int frame))
    {
        int real = frame * PageSize + offset;
        Console.WriteLine($"{name} の {address,2} 番地 → 枠 {frame} → {real} 番地");
    }
    else
    {
        Console.WriteLine($"{name} の {address,2} 番地 → ページフォールト");
    }
}
