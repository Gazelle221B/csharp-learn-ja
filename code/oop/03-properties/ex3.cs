Product tea = new Product { Name = "お茶", Price = 200 };
Product gum = new Product { Name = "ガム", Price = 55 };
Product sample = new Product { Name = "試供品" };
Product statue = new Product { Name = "金の像", Price = 200_000_009 };   // 税込でも int に収まる高い品

tea.Show();
gum.Show();
sample.Show();
statue.Show();

class Product
{
    public required string Name { get; init; }

    public int Price { get; init; }

    public int PriceWithTax => Price + Price / 10;

    public void Show()
    {
        Console.WriteLine($"{Name}: {Price}円 (税込 {PriceWithTax}円)");
    }
}
