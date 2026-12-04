Player p = new Player();
p.Hp = 80;
Console.WriteLine(p.Hp);
p.Hp = 150;
Console.WriteLine(p.Hp);
p.Hp = -20;
Console.WriteLine(p.Hp);

class Player
{
    public int Hp
    {
        get;
        set => field = Math.Clamp(value, 0, 100);
    }
}
