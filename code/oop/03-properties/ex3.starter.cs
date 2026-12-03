Product tea = new Product { Name = "お茶", Price = 200 };
Console.WriteLine($"{tea.Name}: {tea.Price}円 (税込 {tea.PriceWithTax}円)");

class Product
{
    // TODO: Name は必須(required)で、作成時だけ設定できる(init)文字列にする
    public string Name { get; set; } = "";

    // TODO: Price は作成時だけ設定できる(init)整数にする
    public int Price { get; set; }

    // TODO: 税込価格(税率 10%)を返す計算プロパティ。
    //       整数のまま Price * 110 / 100 で計算する
    public int PriceWithTax => 0;
}
