Player p = new Player();
p.Hp = 80;
Console.WriteLine(p.Hp);
p.Hp = 150;
Console.WriteLine(p.Hp);
p.Hp = -20;
Console.WriteLine(p.Hp);

p.Hp += 30;         // 今の値を読み、30 を足して代入し直す
Console.WriteLine(p.Hp);
p.Hp -= 50;
Console.WriteLine(p.Hp);

class Player
{
    public int Hp
    {
        get;
        set => field = Math.Clamp(value, 0, 100);
    }
}
