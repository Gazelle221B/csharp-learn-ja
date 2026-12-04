using System.Text.Json;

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
    if (parts.Length == 1 && parts[0] == "load")
    {
        if (!File.Exists("todo.json"))
        {
            Console.WriteLine("保存がありません");
            continue;
        }
        try
        {
            using JsonDocument document = JsonDocument.Parse(File.ReadAllText("todo.json"));
            JsonElement root = document.RootElement;
            if (!TryReadState(root, "water", out int water)
                || !TryReadState(root, "read", out int read)
                || !TryReadState(root, "tidy", out int tidy))
            {
                Console.WriteLine("保存内容エラー");
                continue;
            }
            int[] states = [water, read, tidy];
            List<Todo> loaded = new();
            for (int i = 0; i < states.Length; i++)
            {
                if (states[i] != 0)
                {
                    loaded.Add(new Todo { Number = i + 1, Done = states[i] == 2 });
                }
            }
            // 全項目を確かめてから、今の一覧を置き換えます。
            items = loaded;
            Console.WriteLine("読み込みました");
        }
        catch (JsonException)
        {
            Console.WriteLine("保存内容エラー");
        }
        continue;
    }
    if (parts.Length == 1 && parts[0] == "save")
    {
        int[] states = new int[3];
        foreach (Todo item in items)
        {
            states[item.Number - 1] = item.Done ? 2 : 1;
        }
        string json = $"{{\"water\":{states[0]},\"read\":{states[1]},"
            + $"\"tidy\":{states[2]}}}";
        File.WriteAllText("todo.json", json + "\n");
        Console.WriteLine("保存しました");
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
static bool TryReadState(JsonElement root, string key, out int state)
{
    state = 0;
    return root.ValueKind == JsonValueKind.Object
        && root.TryGetProperty(key, out JsonElement value)
        && value.ValueKind == JsonValueKind.Number
        && value.TryGetInt32(out state) && state >= 0 && state <= 2;
}

class Todo
{
    public int Number { get; set; }
    public bool Done { get; set; }
}
