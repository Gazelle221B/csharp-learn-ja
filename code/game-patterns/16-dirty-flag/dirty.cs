// 順位表 Ranking に、印 dirty(並びが古くなった)を持たせます。
// 点数を変えたら印を付け、表が要るときに印があれば並べ直して、印を消します。
Ranking ranking = new Ranking(new[] { "あお", "あか", "きいろ", "みどり", "しろ" });
(int Frame, string Name, int Points)[] gains =
{
    (1, "あお", 3), (1, "あか", 5),
    (4, "きいろ", 4), (4, "あお", 3), (4, "みどり", 1),
    (7, "あか", 2),
};

for (int frame = 1; frame <= 8; frame++)
{
    foreach (var gain in gains.Where(gain => gain.Frame == frame)) ranking.AddScore(gain.Name, gain.Points);
    Console.WriteLine($"{frame}: {string.Join("・", ranking.Top(3).Select(player => $"{player.Name} {player.Score}"))}");
}
Console.WriteLine($"並べ直した回数: {ranking.Sorts} 回");

class Ranking
{
    readonly List<Player> players = new List<Player>();
    List<Player> sorted = new List<Player>(); // 前に並べた結果をとっておく
    bool dirty = true; // はじめは、まだ並べていない

    public Ranking(string[] names)
    {
        foreach (string name in names) players.Add(new Player(name));
    }

    public int Sorts { get; private set; }

    public void AddScore(string name, int points)
    {
        players.First(player => player.Name == name).Score += points;
        dirty = true; // 並べ直すのは、表が要るときまで待つ
    }

    public List<Player> Top(int count)
    {
        if (dirty)
        {
            sorted = players.OrderByDescending(player => player.Score).ToList();
            Sorts++;
            dirty = false;
        }
        return sorted.Take(count).ToList();
    }
}

class Player
{
    public Player(string name) => Name = name;
    public string Name { get; }
    public int Score { get; set; }
}
