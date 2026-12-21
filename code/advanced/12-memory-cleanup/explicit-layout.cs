using System.Runtime.InteropServices;

var order = new ExplicitOrder { Kind = 1, Count = 5, Mark = 2 };
Console.WriteLine($"ExplicitOrder: {Marshal.SizeOf<ExplicitOrder>()}");
Console.WriteLine($"中身: {order.Kind} {order.Count} {order.Mark}");

// 項目ごとに、先頭から何バイト目に置くかを書く
[StructLayout(LayoutKind.Explicit)]
struct ExplicitOrder
{
    [FieldOffset(0)] public byte Kind;
    [FieldOffset(1)] public byte Mark;
    [FieldOffset(4)] public int Count;
}
