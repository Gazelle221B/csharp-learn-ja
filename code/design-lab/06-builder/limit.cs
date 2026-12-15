var draft = new OrderBuilder(2);
foreach (int n in new[] { 3, 2 })
{
    try
    {
        var item = draft.Bags(n).Build();
        Console.WriteLine($"完成 {item.Sheets}枚 {item.Bags}個");
    }
    catch (InvalidOperationException e)
    {
        Console.WriteLine(e.Message);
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
