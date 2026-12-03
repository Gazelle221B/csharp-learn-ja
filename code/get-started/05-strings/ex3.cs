double price = 19800;
int rate = 15;
double discounted = price * (100 - rate) / 100;
Console.WriteLine($"定価: {price:N0} 円");
Console.WriteLine($"割引: {rate} %");
Console.WriteLine($"価格: {discounted:N2} 円");
