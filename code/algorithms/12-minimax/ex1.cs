int[][] rows = [[8, 1, 9], [4, 6], [7, 4, 5], [3]];
int best = int.MinValue;
var moves = new List<int>();

for (int i = 0; i < rows.Length; i++)
{
    int score = rows[i].Min();
    if (score > best)
    {
        best = score;
        moves.Clear();
    }
    if (score == best)
        moves.Add(i);
}

Console.WriteLine($"{best}点");
Console.WriteLine(string.Join(" ", moves));
