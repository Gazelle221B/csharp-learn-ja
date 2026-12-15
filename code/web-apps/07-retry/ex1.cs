var receipts = new Dictionary<string, int>();
foreach (string key in new[] { "A", "B", "A", "C", "B" })
{
    if (!receipts.ContainsKey(key))
        receipts[key] = 31 + receipts.Count;
    int no = receipts[key];
    Console.WriteLine($"{key} {no}番");
}
