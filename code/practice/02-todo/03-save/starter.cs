string[] titles = ["水やり", "読書", "片付け"];
List<Todo> items = new();
string? line;
while ((line = Console.ReadLine()) is not null)
{
    string[] parts = line.Trim().Split(' ');
    if (parts.Length == 1 && parts[0] == "end") break;
    if (parts.Length == 1 && parts[0] == "list")
    {
        if (items.Count == 0) Console.WriteLine("用事はありません");
        foreach (Todo item in items.OrderBy(item => item.Number))
        {
            string state = item.Done ? "完了" : "未完";
            Console.WriteLine($"{item.Number} {state} {titles[item.Number - 1]}");
        }
        continue;
    }
    if (parts.Length == 2 && parts[0] == "done")
    {
        if (!int.TryParse(parts[1], out int target) || target < 1 || target > 3)
        {
            Console.WriteLine("入力エラー");
            continue;
        }
        Todo? found = items.FirstOrDefault(item => item.Number == target);
        if (found is null) Console.WriteLine("未登録です");
        else
        {
            found.Done = true;
            Console.WriteLine($"完了 {titles[target - 1]}");
        }
        continue;
    }
    if (parts.Length != 2 || parts[0] != "add"
        || !int.TryParse(parts[1], out int number) || number < 1 || number > 3)
    {
        Console.WriteLine("入力エラー");
        continue;
    }
    if (items.Any(item => item.Number == number))
    {
        Console.WriteLine("追加済み");
        continue;
    }
    items.Add(new Todo { Number = number });
    Console.WriteLine($"追加 {titles[number - 1]}");
}

class Todo
{
    public int Number { get; set; }
    public bool Done { get; set; }
}
