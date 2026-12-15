Check([7, 5, 3, 11]);
Check([7, 5, 11, 3]);
Check([7, 5, 5, 1]);
Check([2, 4, 8, 6]);
Check([7, 5, 9, 5]);

void Check(int[] cards)
{
    int best = Math.Min(cards[0], cards[1]);
    string move = "A";
    int seen = 3;
    if (cards[2] > best)
    {
        seen++;
        int b = Math.Min(cards[2], cards[3]);
        if (b > best)
        {
            best = b;
            move = "B";
        }
    }
    Console.WriteLine($"{move} {best}点 {seen}枚");
}
