List<string> tools = ["星図", "ライト"];
PrintWinterList(tools);
Console.WriteLine($"元の表: {string.Join("、", tools)}");

void PrintWinterList(List<string> items)
{
    // 借りた表に、そのまま書き足してしまう
    items.Add("毛布");
    Console.WriteLine($"冬の表: {string.Join("、", items)}");
}
