Product tea = new Product { Name = "お茶", Price = 200 };
Console.WriteLine($"{tea.Name}: {tea.Price}円 (税込 {tea.PriceWithTax}円)");

class Product
{
    public required string Name { get; init; }

    public int Price { get; init; }

    public int PriceWithTax => Price * 110 / 100;
}
