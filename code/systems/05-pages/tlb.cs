Count("12〜19 を続けて読む", Enumerable.Range(12, 8));
Count("0 から 16 おきに読む", Enumerable.Range(0, 8).Select(n => n * 16));

void Count(string title, IEnumerable<int> addresses)
{
    var recent = new List<int>();   // 最近引いた対応を 2 つだけ覚える
    int hits = 0;
    int misses = 0;
    foreach (int address in addresses)
    {
        int page = address / 16;
        if (recent.Remove(page)) hits++;
        else misses++;
        if (recent.Count == 2) recent.RemoveAt(0);   // 一番古いものを忘れる
        recent.Add(page);   // 使った対応は最後に置き直す
    }
    Console.WriteLine($"{title}: 表を引いた {misses} 回 / 済んだ {hits} 回");
}
