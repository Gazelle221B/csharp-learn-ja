using Bakery.Prices;

// public の入口は、どのプロジェクトからでも呼べる
Console.WriteLine($"合計: {PriceBook.Total(150, 3)}");

// internal の計算は、友達に選ばれたこのプロジェクトだけが呼べる
Console.WriteLine($"100 円: {PriceBook.WithTax(100)}");
Console.WriteLine($"99 円: {PriceBook.WithTax(99)}");
