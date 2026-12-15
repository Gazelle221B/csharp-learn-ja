int[] pages = [0, 1, 2, 0, 3, 0, 1, 4, 0, 1, 2];
const int Frames = 3;   // 主記憶の枠の数
Console.WriteLine($"FIFO: {Run(false)}");
Console.WriteLine($"LRU:  {Run(true)}");

string Run(bool byLastUse)
{
    var inMemory = new List<int>();   // 先頭にある物から追い出す
    string line = "";
    int faults = 0;
    foreach (int page in pages)
    {
        bool hit = inMemory.Contains(page);
        if (hit && byLastUse)
        {
            inMemory.Remove(page);   // 使った物は、最後に並べ直す
            inMemory.Add(page);
        }
        if (!hit)
        {
            if (inMemory.Count == Frames) inMemory.RemoveAt(0);
            inMemory.Add(page);
            faults++;
        }
        line += hit ? $" {page}" : $" {page}*";
    }
    return $"{line}  → {faults} 回";
}
