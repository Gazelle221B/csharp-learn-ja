// 入れ子のループ: 外側が 1 回進むごとに、内側が最初から最後まで回る。
for (int row = 1; row <= 3; row++)
{
    for (int col = 1; col <= 4; col++)
    {
        Console.Write($"({row},{col}) ");
    }
    Console.WriteLine(); // 1 行終わったら改行
}

Console.WriteLine("---");

// 九九の一部(1〜3 の段)。右寄せで桁をそろえる。
for (int a = 1; a <= 3; a++)
{
    for (int b = 1; b <= 9; b++)
    {
        Console.Write($"{a * b,3}");
    }
    Console.WriteLine();
}

Console.WriteLine("---");

// 内側の break は、内側のループだけを抜ける。
for (int a = 1; a <= 3; a++)
{
    for (int b = 1; b <= 3; b++)
    {
        if (b > a)
        {
            break;
        }
        Console.Write("*");
    }
    Console.WriteLine();
}
