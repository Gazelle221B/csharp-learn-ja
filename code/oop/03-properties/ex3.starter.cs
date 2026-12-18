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
    // TODO 1: required を付けて必ず指定させ、set を init に替えて作成時だけ設定できるようにする
    //         (required を付けたら、= "" はいらない)
    public string Name { get; set; } = "";

    // TODO 2: set を init に替えて、作成時だけ設定できるようにする
    public int Price { get; set; }

    // TODO 3: 税率 10% を足した価格を返す(1 円未満は切り捨て)
    //         価格は 0 以上の整数で、税込価格も int に収まるものとする
    public int PriceWithTax => 0;

    public void Show()
    {
        Console.WriteLine($"{Name}: {Price}円 (税込 {PriceWithTax}円)");
    }
}
