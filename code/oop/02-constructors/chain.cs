// this(...) で別のコンストラクターに処理を任せる
Item pen = new Item("ペン", 150, 3);
Item note = new Item("ノート", 200);
Item bag = new Item("袋");

pen.Show();
note.Show();
bag.Show();

class Item
{
    public string Name;
    public int Price;
    public int Count;

    // 本体の処理はここだけに書く
    public Item(string name, int price, int count)
    {
        Name = name;
        Price = price;
        Count = count;
    }

    // 個数を省略したら 1 個とみなす
    public Item(string name, int price) : this(name, price, 1)
    {
    }

    // 値段も省略したら 0 円とみなす
    public Item(string name) : this(name, 0)
    {
    }

    public void Show()
    {
        Console.WriteLine($"{Name}: {Price}円 x {Count}");
    }
}
