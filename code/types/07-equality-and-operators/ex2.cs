var price = new Money(300);
var total = price * 3 + new Money(50);
Console.WriteLine(total);
Console.WriteLine(total > new Money(900));
Console.WriteLine(total < new Money(900));

readonly struct Money(int yen)
{
    public int Yen { get; } = yen;

    public override string ToString() => $"{Yen} 円";

    public static Money operator +(Money l, Money r) => new(l.Yen + r.Yen);

    public static Money operator *(Money m, int k) => new(m.Yen * k);

    public static bool operator >(Money l, Money r) => l.Yen > r.Yen;
    public static bool operator <(Money l, Money r) => l.Yen < r.Yen;
}
