int[][] rows = [[8, 1, 9], [4, 6], [7, 4, 5], [3]];
int best = int.MinValue;
var moves = new List<int>();

for (int i = 0; i < rows.Length; i++)
{
    int score = rows[i].Min();
    // TODO: 記録を更新したら、前の候補を取り消す
    // TODO: 現在の最高点と同じなら、列番号を残す
}

Console.WriteLine($"{best}点");
Console.WriteLine(string.Join(" ", moves));
