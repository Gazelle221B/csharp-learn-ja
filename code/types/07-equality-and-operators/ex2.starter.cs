var price = new Money(300);
var total = price * 3 + new Money(50);
Console.WriteLine(total);
Console.WriteLine(total > new Money(900));
Console.WriteLine(total < new Money(900));

readonly struct Money(int yen)
{
    public int Yen { get; } = yen;

    public override string ToString() => $"{Yen} 円";

    // TODO: + (Money 同士の足し算)
    public static Money operator +(Money l, Money r) => new(0);

    // TODO: * (Money と int の掛け算)
    public static Money operator *(Money m, int k) => new(0);

    // TODO: > と < (金額の比較。対にして定義する必要がある)
    public static bool operator >(Money l, Money r) => false;
    public static bool operator <(Money l, Money r) => false;
}
