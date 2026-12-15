var draft = new OrderBuilder(2);
var plain = draft.Build();
var packed = draft.Bags(1).Build();
Console.WriteLine($"袋あり {packed.Sheets}枚 {packed.Bags}個");
Console.WriteLine($"最初の注文 {plain.Sheets}枚 {plain.Bags}個");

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
