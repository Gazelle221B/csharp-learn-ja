// [Flags] は「複数の値を組み合わせられる」enum。各値は 2 のべき乗にする。
Permission p = Permission.Read | Permission.Write;
Console.WriteLine($"p = {p} ({(int)p})");

Console.WriteLine($"読める: {p.HasFlag(Permission.Read)}");
Console.WriteLine($"実行できる: {p.HasFlag(Permission.Execute)}");

p |= Permission.Execute;          // 追加
Console.WriteLine($"追加後: {p}");

p &= ~Permission.Write;           // 取り除く
Console.WriteLine($"Write を外す: {p}");

Console.WriteLine($"何もなし: {Permission.None}");
Console.WriteLine($"All: {Permission.All}");

[Flags]
enum Permission
{
    None = 0,
    Read = 1,
    Write = 2,
    Execute = 4,
    All = Read | Write | Execute,
}
