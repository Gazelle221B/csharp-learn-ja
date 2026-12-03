// 省略可能な引数は、パラメーターに既定値を書く。省略できるのは末尾側だけ。
Console.WriteLine(Price(1000));
Console.WriteLine(Price(1000, 20));
Console.WriteLine(Price(1000, taxPercent: 10, quantity: 3));

// 名前付き引数: 「引数名: 値」で渡す。順序を入れ替えたり、途中を省いたりできる。
Console.WriteLine(Price(quantity: 2, unitPrice: 500));
Console.WriteLine(Price(800, quantity: 2)); // taxPercent は既定値のまま

// 真偽値の引数は、名前を付けると意味が読み取りやすい。
Console.WriteLine(Label("新製品", bold: true));
Console.WriteLine(Label("在庫なし"));

// 税込み価格(円)。taxPercent と quantity は省略できる。
int Price(int unitPrice, int taxPercent = 10, int quantity = 1)
{
    return unitPrice * quantity * (100 + taxPercent) / 100;
}

string Label(string text, bool bold = false)
{
    return bold ? $"**{text}**" : text;
}
