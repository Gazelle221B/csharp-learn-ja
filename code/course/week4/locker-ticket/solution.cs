string? input = Console.ReadLine();
if (!int.TryParse(input, out int locker) || (locker < 1 || locker > 120))
{
    Console.WriteLine("入力エラー");
    return;
}

Console.WriteLine(FormattableString.Invariant($"L-{locker:D3}"));
