var draft = new OrderBuilder(3);
var a = draft.Bags(2).Build();
var b = draft.Bags(0).Build();
Console.WriteLine($"先の注文 {a.Sheets}枚 {a.Bags}個");
Console.WriteLine($"次の注文 {b.Sheets}枚 {b.Bags}個");

class OrderBuilder(int sheets)
{
    private int bags;
    public OrderBuilder Bags(int count)
    {
        // TODO: 今回指定した袋の数に置き換える
        return this;
    }

    public Order Build()
    {
        if (sheets < 1 || sheets > 3 || bags < 0 || bags > sheets)
            throw new InvalidOperationException("枚数と袋を確認");
        // TODO: 今の値を完成品へ渡す
        return new Order(1, 0);
    }
}

record Order(int Sheets, int Bags);
