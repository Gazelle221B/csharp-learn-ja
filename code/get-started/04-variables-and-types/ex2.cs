const decimal TaxRate = 0.08m;
decimal price = 1200m;
decimal withTax = price * (1 + TaxRate);
Console.WriteLine("税抜: " + price);
Console.WriteLine("税込: " + withTax);
