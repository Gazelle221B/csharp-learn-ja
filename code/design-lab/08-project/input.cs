foreach (string line in new[] { "予約 A", "予約", "取消 C", "受取  B" })
{
    string[] parts = line.Split(' ', StringSplitOptions.RemoveEmptyEntries);
    if (parts.Length != 2 || (parts[1] != "A" && parts[1] != "B"))
        Console.WriteLine("入力を確認");
    else
        Console.WriteLine($"操作={parts[0]} 利用札={parts[1]}");
}
