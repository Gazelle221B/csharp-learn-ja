HexCell a = new HexCell("A"), b = new HexCell("B"), c = new HexCell("C");
HexCell d = new HexCell("D"), e = new HexCell("E");
HexCellPriorityQueue queue = new HexCellPriorityQueue();

Take("空");
Put(a, 5);
Put(b, 5);
Put(c, 6);
Take("一つ目");
Take("二つ目");
Put(d, 0);
Take("棚0へ");
Take("最後");
Take("空");

foreach (HexCell cell in new[] { e, d, c, b, a }) Put(cell, 8);
Change(c, 5);
Change(a, 5);
Change(e, 3);
Change(d, 8);
Change(b, 7);
for (int n = 0; n < 5; n++) Take("順に");

void Put(HexCell cell, int priority)
{
    cell.SearchPriority = priority;
    queue.Enqueue(cell);
    Show($"{cell.Name} を棚{priority}へ");
}

void Change(HexCell cell, int priority)
{
    int oldPriority = cell.SearchPriority;
    cell.SearchPriority = priority;
    queue.Change(cell, oldPriority);
    Show($"{cell.Name} を棚{oldPriority} から棚{priority}");
}

void Take(string name)
{
    HexCell cell = queue.Dequeue();
    string next = cell?.NextWithSamePriority?.Name ?? "なし";
    Show($"{name} {cell?.Name ?? "なし"} 次{next}");
}

void Show(string name)
{
    Console.WriteLine($"[{name} 候補{queue.Count}]");
    foreach (string line in queue.Describe()) Console.WriteLine(line);
}

class HexCell
{
    public string Name;
    public int SearchPriority;
    // 同じ棚の、次のセル。なければ null
    public HexCell NextWithSamePriority;

    public HexCell(string name) => Name = name;
}

class HexCellPriorityQueue
{
    // 番号が優先度。棚の先頭のセルを入れ、空の棚は null にする
    readonly List<HexCell> buckets = new List<HexCell>();
    int minimum = int.MaxValue;
    public int Count;

    public void Enqueue(HexCell cell)
    {
        int priority = cell.SearchPriority;
        while (buckets.Count <= priority) buckets.Add(null);
        // TODO: 棚の先頭へつなぎ、最小の番号と候補の数を直す

    }

    public HexCell Dequeue()
    {
        if (Count == 0) return null;
        // TODO: 空でない最小の棚から、先頭のセルを外して返す
        return null;
    }

    // cell.SearchPriority は、もう新しい値になっている
    public void Change(HexCell cell, int oldPriority)
    {
        // TODO: 古い棚から外し、新しい棚へ入れ直す

    }

    // 空でない棚を、先頭から順に並べる
    public List<string> Describe()
    {
        List<string> lines = new List<string>();
        for (int i = 0; i < buckets.Count; i++)
        {
            if (buckets[i] == null) continue;
            string line = $"棚{i}:";
            HexCell cell = buckets[i];
            // つなぎ方を間違えて輪になっても、六つで止める
            for (int n = 0; cell != null && n < 6; n++)
            {
                line += " " + cell.Name;
                cell = cell.NextWithSamePriority;
            }
            lines.Add(line);
        }
        return lines;
    }
}
