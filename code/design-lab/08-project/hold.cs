var desk = new Desk();
foreach (string id in new[] { "A", "B", "A" })
{
    bool ok = desk.Hold(id);
    Console.WriteLine($"{id} 予約={ok} 保持者={desk.Owner}");
}

class Desk
{
    public string Owner { get; private set; } = "-";
    public bool Hold(string id)
    {
        if (Owner != "-") return false;
        Owner = id;
        return true;
    }
}
