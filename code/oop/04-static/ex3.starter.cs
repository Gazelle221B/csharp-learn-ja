Order a = new Order();
Order b = new Order();
Order c = new Order();
Console.WriteLine(a.Id);
Console.WriteLine(b.Id);
Console.WriteLine(c.Id);

class Order
{
    // 次に割り当てる番号(全注文で共有する)
    private static int nextId = 1001;

    public int Id { get; }

    public Order()
    {
        // TODO: nextId を Id に代入し、そのあとで nextId を 1 増やす
    }
}
