foreach (int n in new[] { -1, 0, 2, 3 })
{
    try
    {
        var item = new OrderBuilder(2).Bags(n).Build();
        Console.WriteLine($"完成 袋{item.Bags}個");
    }
    catch (InvalidOperationException)
    {
        Console.WriteLine($"不可 袋{n}個");
    }
}

class OrderBuilder(int sheets)
{
    private int bags;
    public OrderBuilder Bags(int count)
    {
        bags = count;
        return this;
    }

    public Order Build()
    {
        if (sheets < 1 || sheets > 3 || bags < 0 || bags > sheets)
            throw new InvalidOperationException("枚数と袋を確認");
        return new Order(sheets, bags);
    }
}

record Order(int Sheets, int Bags);
