// 0 から 7 までの数で、3 つの許可の組み合わせをすべて試す
for (int bits = 0; bits < 8; bits++)
{
    Permission p = (Permission)bits;
    Console.WriteLine($"{p}: {CanEdit(p)}");
}

// TODO: Read と Write の両方を含むときだけ true を返す
bool CanEdit(Permission p)
{
    return p != Permission.None;
}

[Flags]
enum Permission
{
    None = 0,
    Read = 1,
    Write = 2,
    Execute = 4,
}
