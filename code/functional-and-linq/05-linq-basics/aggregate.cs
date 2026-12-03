Item[] cart = [new("りんご", 120, 3), new("みかん", 80, 5), new("ぶどう", 400, 1)];

Console.WriteLine(cart.Count());
Console.WriteLine(cart.Count(i => i.Price >= 100));

// Sum / Average / Max / Min には、取り出したい値を返すラムダ式を渡す
Console.WriteLine(cart.Sum(i => i.Price * i.Quantity));
Console.WriteLine(cart.Average(i => i.Price));
Console.WriteLine(cart.Max(i => i.Price));
Console.WriteLine(cart.Min(i => i.Quantity));

// 値ではなく、最大の要素そのものがほしいときは MaxBy
Console.WriteLine(cart.MaxBy(i => i.Price)!.Name);

// 空のシーケンスでは、Sum は 0 になるが Max と Average は例外
int[] none = [];
Console.WriteLine(none.Sum());
try
{
    Console.WriteLine(none.Max());
}
catch (InvalidOperationException)
{
    Console.WriteLine("空では Max できない");
}

record Item(string Name, int Price, int Quantity);
