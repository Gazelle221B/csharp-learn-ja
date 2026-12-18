GiftBox book = new GiftBox("本", "赤");
Console.WriteLine($"{book.Label} / {book.Size} 号 / {book.Ribbon}");

GiftBox cup = new GiftBox("コップ", "青");
Console.WriteLine($"{cup.Label} / {cup.Size} 号 / {cup.Ribbon}");

class Box
{
    public string Label;
    public int Size;

    public Box(string label, int size)
    {
        Label = label;
        Size = size;
        Console.WriteLine($"箱を用意: {Label}");
    }
}

class GiftBox : Box
{
    public string Ribbon = "";

    // TODO 1: 「贈り物の」を付けた名前と、大きさ 3 を基底クラスに渡す
    public GiftBox(string label, string ribbon) : base("", 0)
    {
        // TODO 2: リボンの色を保存し、「リボンを結ぶ: 色」と表示する
    }
}
