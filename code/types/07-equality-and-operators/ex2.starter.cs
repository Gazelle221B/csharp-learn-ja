var price = new Money(300);
var total = price * 3 + new Money(50);
Console.WriteLine($"合計: {total}");
Console.WriteLine($"2 個と 1 個: {price * 2 + price}");
Console.WriteLine($"120 円を 4 個: {new Money(120) * 4}");

Compare(total, new Money(900));
Compare(new Money(900), new Money(900));
Compare(price, new Money(900));
Compare(price, new Money(100));
Compare(new Money(901), new Money(900));
Compare(new Money(900), new Money(901));

void Compare(Money l, Money r)
{
    Console.WriteLine($"{l} と {r}: > は {l > r}, < は {l < r}");
}

readonly struct Money(int yen)
{
    public int Yen { get; } = yen;

    public override string ToString() => $"{Yen} 円";

    // TODO 1: Money どうしの足し算
    public static Money operator +(Money l, Money r) => new(0);

    // TODO 2: Money と int の掛け算
    public static Money operator *(Money m, int k) => new(0);

    // TODO 3: 金額の比較(> と < は、対にして定義する必要がある)
    public static bool operator >(Money l, Money r) => false;
    public static bool operator <(Money l, Money r) => false;
}
