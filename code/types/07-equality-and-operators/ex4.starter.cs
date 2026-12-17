var seat = new Seat("A", 1);
var same = new Seat("A", 1);

Console.WriteLine($"同じ席: {seat.Equals(same)}");
Console.WriteLine($"列だけ違う: {seat.Equals(new Seat("B", 1))}");
Console.WriteLine($"番号だけ違う: {seat.Equals(new Seat("A", 2))}");
Console.WriteLine($"別の型: {seat.Equals("A1")}");

var reserved = new HashSet<Seat> { seat };
Console.WriteLine($"A1 は予約済み: {reserved.Contains(same)}");
Console.WriteLine($"A2 は予約済み: {reserved.Contains(new Seat("A", 2))}");

Console.WriteLine($"null: {seat.Equals(null)}");

class Seat(string row, int number)
{
    public string Row { get; } = row;
    public int Number { get; } = number;

    // TODO 1: obj が Seat で、Row と Number が両方等しければ true を返す
    public override bool Equals(object? obj) => ReferenceEquals(this, obj);

    // TODO 2: Equals で比べる 2 つの値から、ハッシュコードを作る
    public override int GetHashCode() => base.GetHashCode();
}
