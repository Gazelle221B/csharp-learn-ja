var seat = new Seat("A", 1);
var same = new Seat(new string(['A']), 1);   // 列の文字列も新しく作る
var rowOnly = new Seat("B", 1);
var numberOnly = new Seat("A", 2);
var far = new Seat("C", 12);
object farCopy = new Seat(new string(['C']), 12);   // object 型の変数に入れた席

Console.WriteLine($"同じ席: {seat.Equals(same)}, {same.Equals(seat)}");
Console.WriteLine($"列に同じ文字列を使った席: {seat.Equals(new Seat(seat.Row, 1))}, {new Seat(seat.Row, 1).Equals(seat)}");
Console.WriteLine($"自分自身: {seat.Equals(seat)}");
Console.WriteLine($"C12 どうし: {far.Equals(farCopy)}, {farCopy.Equals(far)}");
Console.WriteLine($"列だけ違う: {seat.Equals(rowOnly)}, {rowOnly.Equals(seat)}");
Console.WriteLine($"番号だけ違う: {seat.Equals(numberOnly)}, {numberOnly.Equals(seat)}");
Console.WriteLine($"列の文字列は別で、番号が違う: {same.Equals(numberOnly)}, {numberOnly.Equals(same)}");
Console.WriteLine($"列も番号も違う: {seat.Equals(far)}, {far.Equals(seat)}");
Console.WriteLine($"別の型: {seat.Equals("A1")}");

var reserved = new HashSet<Seat> { seat, far };
Console.WriteLine($"A1 は予約済み: {reserved.Contains(same)}");
Console.WriteLine($"列に同じ文字列を使った A1 は予約済み: {reserved.Contains(new Seat(seat.Row, 1))}");
Console.WriteLine($"C12 は予約済み: {reserved.Contains(new Seat(new string(['C']), 12))}");
Console.WriteLine($"A2 は予約済み: {reserved.Contains(numberOnly)}");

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
