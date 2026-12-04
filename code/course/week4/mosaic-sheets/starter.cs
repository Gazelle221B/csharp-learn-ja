string? input = Console.ReadLine();
if (!int.TryParse(input, out int tiles) || (tiles < 0 || tiles > 1000))
{
    Console.WriteLine("入力エラー");
    return;
}

// TODO: 12 枚入りのシートが何枚必要か計算する。
int sheets = 0;
Console.WriteLine($"シート {sheets} 枚");
