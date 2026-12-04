using Shop.Models;
using Shop.Services;

// 名前空間を using で取り込んだので、短い名前で書ける
Product apple = new("りんご", 120);
Cart cart = new();
cart.Add(apple);
cart.Add(new Product("みかん", 80));
Console.WriteLine(cart.Total());

// 完全修飾名なら、using なしでも書ける
Shop.Models.Product pear = new("なし", 150);
Console.WriteLine(pear.Name);

// 型の完全名には、名前空間も含まれる
Console.WriteLine(typeof(Product).FullName);
Console.WriteLine(typeof(Cart).Namespace);

// 実際のプロジェクトでは、名前空間ごとにファイルを分け、
// 1 行の「namespace Shop.Models;」(ファイルスコープ)で宣言する。
// ここでは 1 ファイルで動かすため、ブロック形式で並べている。
namespace Shop.Models
{
    class Product(string name, int price)
    {
        public string Name { get; } = name;
        public int Price { get; } = price;
    }
}

namespace Shop.Services
{
    // 別の名前空間の型を使うには、using か完全修飾名が必要
    using Shop.Models;

    class Cart
    {
        private readonly List<Product> _items = [];

        public void Add(Product product) => _items.Add(product);

        public int Total()
        {
            int total = 0;
            foreach (Product item in _items)
            {
                total += item.Price;
            }
            return total;
        }
    }
}
