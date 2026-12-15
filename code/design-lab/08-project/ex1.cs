var desk = new Desk();
desk.Hold("A");
foreach (string id in new[] { "B", "A", "A" })
{
    bool ok = desk.Cancel(id);
    Console.WriteLine($"{id} 取消={ok} 保持者={desk.Owner}");
}

class Desk
{
    public string Owner { get; private set; } = "-";
    public void Hold(string id)
    {
        if (Owner == "-") Owner = id;
    }
    public bool Cancel(string id)
    {
        if (Owner != id || Owner == "-") return false;
        Owner = "-";
        return true;
    }
}
