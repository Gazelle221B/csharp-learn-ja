using System.Dynamic;
using Microsoft.CSharp.RuntimeBinder;

// 項目を決めずに作り、後から足していく
dynamic card = new ExpandoObject();
card.Name = "柿";
card.Price = 120;
Console.WriteLine($"{card.Name} {card.Price} 円");

card.Origin = "奈良";
Console.WriteLine($"産地: {card.Origin}");

// 中身は、名前と値の辞書としても読める
var items = (IDictionary<string, object?>)card;
Console.WriteLine($"項目の数: {items.Count}");
Console.WriteLine($"Stock がある: {items.ContainsKey("Stock")}");

try
{
    Console.WriteLine(card.Stock);
}
catch (RuntimeBinderException)
{
    Console.WriteLine("Stock は読めない");
}
