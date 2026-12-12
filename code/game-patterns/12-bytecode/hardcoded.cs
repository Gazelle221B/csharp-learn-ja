// すごろくのマスの効果を、コードの switch に直接書きます。
// 効果を増やすたびに、この switch を書き足して作り直すことになります。
Player player = new Player { Coins = 3 };
string[] squares = { "コイン+2", "2 マス進む", "コイン2倍" };

foreach (string square in squares)
{
    Squares.Apply(square, player);
    Console.WriteLine($"{square} → 位置 {player.Position}  コイン {player.Coins}");
}

class Player
{
    public int Position { get; set; }
    public int Coins { get; set; }
}

static class Squares
{
    public static void Apply(string square, Player player)
    {
        switch (square)
        {
            case "コイン+2":
                player.Coins += 2;
                break;
            case "2 マス進む":
                player.Position += 2;
                break;
            default:
                // 「コイン2倍」は、まだコードに書いていないので何も起きない
                break;
        }
    }
}
