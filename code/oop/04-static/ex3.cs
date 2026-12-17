Order a = new Order();
Order b = new Order();
Order c = new Order();
Console.WriteLine(a.Id);
Console.WriteLine(b.Id);
Console.WriteLine(c.Id);

Order d = new Order();
Console.WriteLine(d.Id);
Console.WriteLine(a.Id);    // 前の注文の番号は変わらない

class Order
{
    // 次に割り当てる番号(全注文で共有する)
    private static int nextId = 1001;

    public int Id { get; }

    public Order()
    {
        Id = nextId;
        nextId++;
    }
}
