string? input = Console.ReadLine();
if (!int.TryParse(input, out int locker) || (locker < 1 || locker > 120))
{
    Console.WriteLine("入力エラー");
    return;
}

// TODO: 番号を 3 桁にそろえ、先頭に L- を付ける。
Console.WriteLine(locker);
