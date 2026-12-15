// n 行 n 列の座席表を、1 マスずつ埋めた回数を数えます。
Console.WriteLine($"n = 3: {CountCells(3)} マス");
Console.WriteLine($"n = 6: {CountCells(6)} マス");
Console.WriteLine($"n = 12: {CountCells(12)} マス");

int CountCells(int n)
{
    int count = 0;
    // TODO: 行 row を 0 から n - 1 まで回し、その中で列 col も
    // 0 から n - 1 まで回す。1 マス埋めるたびに count を 1 増やす
    return count;
}
