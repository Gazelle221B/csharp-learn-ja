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
    // TODO: Bの2枚目が必要なときだけ、枚数を増やして調べる
    // TODO: Aより有利なら、点と列名を一緒に更新する
    Console.WriteLine($"{move} {best}点 {seen}枚");
}
