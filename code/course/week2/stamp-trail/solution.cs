int count = int.Parse(Console.ReadLine() ?? "0");
if (count < 0 || count > 20)
{
    Console.WriteLine("件数が範囲外です");
    return;
}
if (count == 0)
{
    Console.WriteLine("出発前");
    return;
}
for (int number = 1; number <= count; number++)
{
    Console.WriteLine($"第{number}チェックポイント");
}
