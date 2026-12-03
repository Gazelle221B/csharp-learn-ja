Player p = new Player();
p.Hp = 80;
Console.WriteLine(p.Hp);
p.Hp = 150;
Console.WriteLine(p.Hp);
p.Hp = -20;
Console.WriteLine(p.Hp);

class Player
{
    // TODO: set で値を 0 以上 100 以下に丸めるようにする
    //       (field キーワードと Math.Clamp を使う)
    public int Hp { get; set; }
}
