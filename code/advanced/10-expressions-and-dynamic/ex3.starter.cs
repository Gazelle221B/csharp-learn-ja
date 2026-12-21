using System.Dynamic;

// 確かめる側。書き換えない
Console.WriteLine(Describe(Card("柿", 120)));
Console.WriteLine(Describe(Card("杏", 0)));
Console.WriteLine(Describe(Card("李", -1)));
Console.WriteLine(Describe(Card("桃", null)));
Console.WriteLine(Describe(CardWithoutPrice("梨")));
Console.WriteLine(Describe(Card("栗", "150")));
Console.WriteLine(Describe(Card("柚", 90.5)));
Console.WriteLine(Describe(Card("梅", 150L)));
Console.WriteLine(Describe(Card("苺", (short)18)));
Console.WriteLine(Describe(Card("橙", (byte)8)));

// 外から届いた記録の代わり
ExpandoObject Card(string name, object? price)
{
    dynamic card = CardWithoutPrice(name);
    card.Price = price;
    return card;
}

ExpandoObject CardWithoutPrice(string name)
{
    dynamic card = new ExpandoObject();
    card.Name = name;
    return card;
}

string Describe(dynamic card)
{
    string name = card.Name;
    // TODO: Price がない・null・int・それ以外の 4 通りに分ける
    int yen = card.Price;
    return $"{name} {yen} 円";
}
