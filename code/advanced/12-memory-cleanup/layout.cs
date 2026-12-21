using System.Runtime.InteropServices;

var a = new Order { Kind = 1, Count = 5, Mark = 2 };
var b = new PackedOrder { Kind = 1, Count = 5, Mark = 2 };
var c = new SortedOrder { Kind = 1, Count = 5, Mark = 2 };

// 外の部品へ渡すときの形の大きさ(バイト)
Console.WriteLine($"Order: {Marshal.SizeOf<Order>()}");
Console.WriteLine($"PackedOrder: {Marshal.SizeOf<PackedOrder>()}");
Console.WriteLine($"SortedOrder: {Marshal.SizeOf<SortedOrder>()}");
Console.WriteLine($"中身: {a.Count} {b.Count} {c.Count}");

// 書いた順に並べ、int を 4 の倍数の位置に置く
struct Order
{
    public byte Kind;
    public int Count;
    public byte Mark;
}

// 書いた順に、すき間を空けずに詰める
[StructLayout(LayoutKind.Sequential, Pack = 1)]
struct PackedOrder
{
    public byte Kind;
    public int Count;
    public byte Mark;
}

// 大きい項目を先に書くと、すき間が減る
struct SortedOrder
{
    public int Count;
    public byte Kind;
    public byte Mark;
}
