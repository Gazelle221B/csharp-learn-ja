// 確かめる側(書き換えない)
List<Seat> booked = [new Seat(1, 2), new Seat(3, 4)];
Check(booked.Contains(new Seat(3, 4)), "3 列 4 番");
Check(booked.Contains(new Seat(4, 3)), "4 列 3 番");
Check(booked.Contains(new Seat(3, 2)), "3 列 2 番");
Check(booked.Contains(new Seat(3, 5)), "3 列 5 番");
Check(booked.Contains(new Seat(2, 4)), "2 列 4 番");
Check(booked.Contains(new Seat(4, 4)), "4 列 4 番");
var taken = new HashSet<Seat>(booked);
Check(taken.Contains(new Seat(1, 2)), "1 列 2 番");
Check(taken.Contains(new Seat(2, 1)), "2 列 1 番");
// 数えるのは Equals(object? obj) が呼ばれた回数。箱の数そのものではない
Console.WriteLine($"object 版の呼び出し: {Seat.ObjectCalls} 回");

static void Check(bool found, string seat) =>
    Console.WriteLine($"{seat}: {(found ? "予約済み" : "空き")}");

struct Seat(int row, int number) : IEquatable<Seat>
{
    public static int ObjectCalls;

    public int Row => row;
    public int Number => number;

    // object で受け取る比べ方(書き換えない)。呼ばれた回数を数える
    public override bool Equals(object? obj)
    {
        ObjectCalls++;
        return obj is Seat other && Row == other.Row && Number == other.Number;
    }

    // Seat のまま受け取るので、箱を作らない
    public bool Equals(Seat other) => Row == other.Row && Number == other.Number;

    public override int GetHashCode() => HashCode.Combine(Row, Number);
}
