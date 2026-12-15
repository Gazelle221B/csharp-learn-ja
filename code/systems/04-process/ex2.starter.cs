foreach (string order in new[] { "AAABBB", "ABABABABAB" })
{
    int count = 0;
    int[] mine = [0, 0];
    int[] step = [0, 0];
    int holder = -1;   // 鍵を持っている人。-1 は誰も持っていない
    foreach (char who in order)
    {
        int t = who == 'A' ? 0 : 1;
        if (step[t] == 3) continue;                  // もう終わった
        if (holder != -1 && holder != t) continue;   // 鍵を待つ

        // TODO: 「読む」の前に鍵を取り、「書く」の後に鍵を返す
        if (step[t] == 0) mine[t] = count;
        if (step[t] == 1) mine[t]++;
        if (step[t] == 2) count = mine[t];
        step[t]++;
    }
    Console.WriteLine($"{order}: count {count}");
}
