Player ao = new Player("アオ");
Player yui = new Player("ユイ");

ao.AddScore(3);
ao.Show();
yui.AddScore(5);
yui.Show();
ao.AddScore(4);
ao.Show();
yui.Show();         // ユイは点を取っていないが、チームの点は増えている

class Player
{
    // TODO 1: チームの点を、全員で 1 つだけ持つようにする
    public int TeamScore;

    public string Name;
    public int Score;

    public Player(string name)
    {
        Name = name;
    }

    public void AddScore(int point)
    {
        // TODO 2: 自分の点と、チームの点の両方に足す
        Score += point;
    }

    public void Show()
    {
        Console.WriteLine($"{Name}: {Score} 点 (チーム {TeamScore} 点)");
    }
}
