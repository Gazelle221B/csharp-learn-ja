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
    // TODO: 語数と利用札を調べてから Apply へ渡す
    return false;
}

class Desk
{
    public string Owner { get; private set; } = "-";
    public string State { get; private set; } = "空き";

    public bool Apply(string action, string id)
    {
        // TODO: 今の状態、操作、利用札で可否を決め、成功時だけ更新する
        return false;
    }
}
