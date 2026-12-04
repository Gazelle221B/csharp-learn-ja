Console.WriteLine("品名を1行で入力してください。");
string product = Console.ReadLine() ?? "";
Console.WriteLine($"売り場の札: {product}");
