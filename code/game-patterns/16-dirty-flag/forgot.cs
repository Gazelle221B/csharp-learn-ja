// 点数を増やす道が 2 つあります。AddScore は印を付けますが、
// 後から足した GiveBonus は、点数を直接書き換えて、印を付け忘れました。
Ranking ranking = new Ranking(new[] { "あお", "あか", "きいろ" });
ranking.AddScore("あお", 3);
ranking.AddScore("あか", 5);
Console.WriteLine($"1: {ranking.Draw()}");
ranking.GiveBonus("きいろ", 10); // 印を付けない
Console.WriteLine($"2: {ranking.Draw()}  ← きいろ 10 が先頭のはず");
ranking.AddScore("あお", 1); // 別の点数で印が付くと、やっと並び直る
Console.WriteLine($"3: {ranking.Draw()}");

class Ranking
{
    readonly List<Player> players = new List<Player>();
    List<Player> sorted = new List<Player>();
    bool dirty = true;

    public Ranking(string[] names)
    {
        foreach (string name in names) players.Add(new Player(name));
    }

    public void AddScore(string name, int points)
    {
        Find(name).Score += points;
        dirty = true;
    }

    public void GiveBonus(string name, int points)
    {
        Find(name).Score += points; // dirty = true; を書き忘れた
    }

    public string Draw()
    {
        if (dirty)
        {
            sorted = players.OrderByDescending(player => player.Score).ToList();
            dirty = false;
        }
        return string.Join("・", sorted.Select(player => $"{player.Name} {player.Score}"));
    }

    Player Find(string name) => players.First(player => player.Name == name);
}

class Player
{
    public Player(string name) => Name = name;
    public string Name { get; }
    public int Score { get; set; }
}
