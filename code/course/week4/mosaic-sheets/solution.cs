string? input = Console.ReadLine();
if (!int.TryParse(input, out int tiles) || (tiles < 0 || tiles > 1000))
{
    Console.WriteLine("入力エラー");
    return;
}

int sheets = (int)Math.Ceiling((double)tiles / 12);
Console.WriteLine($"シート {sheets} 枚");
