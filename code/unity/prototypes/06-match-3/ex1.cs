// 一回の操作でできた列の長さです。落下の後にできた列も続けます。
ShowScores("1 回目の操作", new[] { 3, 3, 4 });
ShowScores("2 回目の操作", new[] { 5, 4, 3, 3 });

static void ShowScores(string title, int[] lengths)
{
    Console.WriteLine(title);
    int multiplier = 1;
    int total = 0;
    foreach (int length in lengths)
    {
        int score = length * multiplier;
        // 次の列は、この列より 1 つ大きい倍率で採点する
        multiplier++;
        total += score;
        Console.WriteLine($"長さ {length}: {score} 点");
    }
    Console.WriteLine($"合計 {total} 点");
}
