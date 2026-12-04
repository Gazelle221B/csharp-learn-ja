if (!int.TryParse(Console.ReadLine(), out int number)
    || number < 0 || number > 2)
{
    Console.WriteLine("手の入力エラー");
    return;
}
Hand player = (Hand)number;
Console.WriteLine($"あなた: {HandName(player)}");

string HandName(Hand hand) => hand switch
{
    Hand.Rock => "グー",
    Hand.Scissors => "チョキ",
    _ => "パー",
};

enum Hand { Rock, Scissors, Paper }
