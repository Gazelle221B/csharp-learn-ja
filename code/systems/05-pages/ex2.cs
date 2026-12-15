int[] pages = [2, 0, 1, 2, 3, 2, 0, 4, 2, 0, 1, 3];
const int Limit = 8;   // ページフォールトは 8 回までにしたい
int best = 0;
for (int frames = 1; frames <= 5; frames++)
{
    int faults = Faults(frames);
    Console.WriteLine($"枠 {frames}: {faults} 回");
    if (best == 0 && faults <= Limit) best = frames;
}
Console.WriteLine($"{Limit} 回以下にできる最小の枠は {best}");

int Faults(int frames)
{
    var inMemory = new List<int>();   // 先頭が、一番長く使っていない物
    int faults = 0;
    foreach (int page in pages)
    {
        if (!inMemory.Remove(page))
        {
            faults++;
            if (inMemory.Count == frames) inMemory.RemoveAt(0);
        }
        inMemory.Add(page);   // 使った物は、いつも最後に並べる
    }
    return faults;
}
