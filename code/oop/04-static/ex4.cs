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
    public static int TeamScore;

    public string Name;
    public int Score;

    public Player(string name)
    {
        Name = name;
    }

    public void AddScore(int point)
    {
        Score += point;
        TeamScore += point;
    }

    public void Show()
    {
        Console.WriteLine($"{Name}: {Score} 点 (チーム {TeamScore} 点)");
    }
}
