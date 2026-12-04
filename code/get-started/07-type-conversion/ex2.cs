string? line1 = Console.ReadLine();
string? line2 = Console.ReadLine();
int.TryParse(line1, out int first);
int.TryParse(line2, out int second);
int sum = first + second;
Console.WriteLine($"合計: {sum}");
