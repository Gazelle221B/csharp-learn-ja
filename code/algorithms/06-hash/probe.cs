// 0 以上が札の番号。-1 は未使用、-2 は取り出した跡。
int[] slots = [-1, -1, -2, 7, 17];
foreach (int target in new[] { 17, 22 })
{
    bool found = false;
    for (int j = 0; j < slots.Length; j++)
    {
        int i = (target % slots.Length + j) % slots.Length;
        Console.Write($"[{i}]");
        if (slots[i] == -1) break;
        if (slots[i] != target) continue;
        found = true;
        break;
    }
    Console.WriteLine(found ? " あり" : " なし");
}
