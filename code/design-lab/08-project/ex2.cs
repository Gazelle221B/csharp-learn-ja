var desk = new Desk();
var cases = new[]
{
    ("予約 A", true, "予約中", "A"),
    ("予約 B", false, "予約中", "A"),
    ("取消 B", false, "予約中", "A"),
    ("取消 A", true, "空き", "-"),
    ("予約 B", true, "予約中", "B"),
    ("受取 B", true, "貸出中", "B"),
    ("取消 B", false, "貸出中", "B"),
    ("返却", false, "貸出中", "B"),
    ("返却 B", true, "空き", "-")
};
foreach (var (line, ok, state, owner) in cases)
{
    bool result = Run(desk, line);
    bool match = result == ok && desk.State == state && desk.Owner == owner;
    string mark = match ? "一致" : "不一致";
    Console.WriteLine($"{line} {desk.State} {desk.Owner} {mark}");
}

static bool Run(Desk desk, string line)
{
    string[] parts = line.Split(' ', StringSplitOptions.RemoveEmptyEntries);
    if (parts.Length != 2 || (parts[1] != "A" && parts[1] != "B"))
        return false;
    return desk.Apply(parts[0], parts[1]);
}

class Desk
{
    public string Owner { get; private set; } = "-";
    public string State { get; private set; } = "空き";

    public bool Apply(string action, string id)
    {
        if (action == "予約" && State == "空き")
        {
            Owner = id;
            State = "予約中";
            return true;
        }
        if (id != Owner) return false;
        if (action == "受取" && State == "予約中")
        {
            State = "貸出中";
            return true;
        }
        if ((action == "取消" && State == "予約中") ||
            (action == "返却" && State == "貸出中"))
        {
            State = "空き";
            Owner = "-";
            return true;
        }
        return false;
    }
}
