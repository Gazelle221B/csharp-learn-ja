string? text = Console.ReadLine();
if (text == null)
{
    Console.WriteLine("入力がありません");
    return;
}
try
{
    int pots = int.Parse(text);
    if (pots < 0 || pots > 30)
    {
        Console.WriteLine("0～30 で入力してください");
    }
    else
    {
        Console.WriteLine($"受付: {pots} 鉢");
    }
}
catch (FormatException)
{
    Console.WriteLine("整数で入力してください");
}
catch (OverflowException)
{
    Console.WriteLine("int の範囲外です");
}
