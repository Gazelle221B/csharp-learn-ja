// 順位表の Top を書きます。印 dirty があるときだけ並べ直し、印を消します。
Ranking ranking = new Ranking(new[] { "そら", "うみ", "もり" });
for (int frame = 1; frame <= 4; frame++)
{
    if (frame == 1) ranking.AddScore("うみ", 2);
    if (frame == 3)
    {
        ranking.AddScore("もり", 4);
        ranking.AddScore("そら", 1);
    }
    Console.WriteLine($"{frame}: {string.Join("・", ranking.Top().Select(player => $"{player.Name} {player.Score}"))}");
}
Console.WriteLine($"並べ直した回数: {ranking.Sorts} 回");

class Ranking
{
    readonly List<Player> players = new List<Player>();
    List<Player> sorted = new List<Player>();
    bool dirty = true;

    public Ranking(string[] names)
    {
        foreach (string name in names) players.Add(new Player(name));
    }

    public int Sorts { get; private set; }

    public void AddScore(string name, int points)
    {
        players.First(player => player.Name == name).Score += points;
        dirty = true;
    }

    public List<Player> Top()
    {
        if (dirty)
        {
            sorted = players.OrderByDescending(player => player.Score).ToList();
            Sorts++;
            dirty = false;
        }
        return sorted;
    }
}

class Player
{
    public Player(string name) => Name = name;
    public string Name { get; }
    public int Score { get; set; }
}
