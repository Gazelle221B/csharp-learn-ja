var desk = new Desk();
desk.Hold("A");
bool ok = desk.Cancel("B");
Console.WriteLine($"拒否={!ok} 保持者一致={desk.Owner == "A"}");

class Desk
{
    public string Owner { get; private set; } = "-";
    public void Hold(string id)
    {
        if (Owner == "-") Owner = id;
    }
    public bool Cancel(string id)
    {
        bool allowed = Owner == id;
        Owner = "-";
        return allowed;
    }
}
