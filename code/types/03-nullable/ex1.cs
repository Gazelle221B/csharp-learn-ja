int?[] scores = [90, null, 75, null];

foreach (int? s in scores)
{
    Console.WriteLine(s?.ToString() ?? "欠席");
}
