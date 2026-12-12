// 5 人の点数の順位表です。毎フレーム、表の上位 3 人を描きます。
// 点数は 1・4・7 フレーム目にだけ増えます(全部で 6 回)。
List<Player> players = new List<Player>
{
    new Player("あお"), new Player("あか"), new Player("きいろ"), new Player("みどり"), new Player("しろ"),
};
(int Frame, string Name, int Points)[] gains =
{
    (1, "あお", 3), (1, "あか", 5),
    (4, "きいろ", 4), (4, "あお", 3), (4, "みどり", 1),
    (7, "あか", 2),
};

// 並べ直し方を 2 通り、同時に試して数えます。
List<Player> changed = new List<Player>(); // 点数が変わるたびに並べ直した結果
int everyChange = 0;
int everyFrame = 0;
for (int frame = 1; frame <= 8; frame++)
{
    foreach (var gain in gains.Where(gain => gain.Frame == frame))
    {
        players.First(player => player.Name == gain.Name).Score += gain.Points;
        changed = players.OrderByDescending(player => player.Score).ToList();
        everyChange++;
    }
    List<Player> sorted = players.OrderByDescending(player => player.Score).ToList(); // 描くたびに並べ直す
    everyFrame++;
    Console.WriteLine($"{frame}: {string.Join("・", sorted.Take(3).Select(player => $"{player.Name} {player.Score}"))}");
}
Console.WriteLine($"描くたびに並べ直す: {everyFrame} 回(点数が変わったのは 3 フレームだけ)");
Console.WriteLine($"変わるたびに並べ直す: {everyChange} 回(表を描くのは 1 フレームに 1 回)");

class Player
{
    public Player(string name) => Name = name;
    public string Name { get; }
    public int Score { get; set; }
}
