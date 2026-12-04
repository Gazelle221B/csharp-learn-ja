if (!int.TryParse(Console.ReadLine(), out int seed))
{
    Console.WriteLine("シードの入力エラー");
    return;
}
Random random = new Random(seed);
int wins = 0;
int losses = 0;
int draws = 0;
while (true)
{
    string? input = Console.ReadLine();
    if (input is null || input == "終了") break;
    if (!int.TryParse(input, out int number) || number < 0 || number > 2)
    {
        Console.WriteLine("手の入力エラー");
        continue;
    }
    Hand player = (Hand)number;
    Hand computer = (Hand)random.Next(3);
    string result = (player, computer) switch
    {
        var (p, c) when p == c => "あいこ",
        (Hand.Rock, Hand.Scissors) => "勝ち",
        (Hand.Scissors, Hand.Paper) => "勝ち",
        (Hand.Paper, Hand.Rock) => "勝ち",
        _ => "負け",
    };
    Console.WriteLine($"あなた: {HandName(player)} / 相手: {HandName(computer)}");
    Console.WriteLine(result);
    if (result == "勝ち") wins++;
    else if (result == "負け") losses++;
    else draws++;
}
Console.WriteLine($"集計: {wins}勝 {losses}敗 {draws}分");

string HandName(Hand hand) => hand switch
{
    Hand.Rock => "グー",
    Hand.Scissors => "チョキ",
    _ => "パー",
};

enum Hand { Rock, Scissors, Paper }
