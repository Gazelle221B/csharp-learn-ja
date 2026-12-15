var receipts = new Dictionary<string, int>();
foreach (string key in new[] { "A", "B", "A", "C", "B" })
{
    // TODO: 初回だけ採番し、再送なら同じ番号を読む
    int no = 0;
    Console.WriteLine($"{key} {no}番");
}
