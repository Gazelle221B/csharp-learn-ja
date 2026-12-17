Product tea = new Product { Name = "お茶", Price = 200 };
Product gum = new Product { Name = "ガム", Price = 55 };
Product sample = new Product { Name = "試供品" };

tea.Show();
gum.Show();
sample.Show();

class Product
{
    // TODO 1: 必ず指定させ、作成時だけ設定できるようにする
    public string Name { get; set; } = "";

    // TODO 2: 作成時だけ設定できるようにする
    public int Price { get; set; }

    // TODO 3: 税率 10% を足した価格を返す(1 円未満は切り捨て)
    public int PriceWithTax => 0;

    public void Show()
    {
        Console.WriteLine($"{Name}: {Price}円 (税込 {PriceWithTax}円)");
    }
}
