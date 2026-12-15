// n 行 n 列の座席表を、1 マスずつ埋めた回数を数えます。
Console.WriteLine($"n = 3: {CountCells(3)} マス");
Console.WriteLine($"n = 6: {CountCells(6)} マス");
Console.WriteLine($"n = 12: {CountCells(12)} マス");

int CountCells(int n)
{
    int count = 0;
    for (int row = 0; row < n; row++)
    {
        // 1 行ぶんで n マス。それが n 行あるので n × n マス
        for (int col = 0; col < n; col++)
        {
            count++;
        }
    }
    return count;
}
