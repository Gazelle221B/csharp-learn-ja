string line = "  apple,banana,cherry  ";
string[] parts = line.Trim().Split(',');
Console.WriteLine(string.Join(" | ", parts).ToUpper());
