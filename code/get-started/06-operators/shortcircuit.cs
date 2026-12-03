// && と || は、左側だけで結果が決まるとき右側を評価しない(短絡評価)
bool Check(string label, bool value)
{
    Console.WriteLine($"{label} を評価");
    return value;
}

Console.WriteLine("-- && --");
bool r1 = Check("左", false) && Check("右", true);   // 右は評価されない
Console.WriteLine(r1);

Console.WriteLine("-- || --");
bool r2 = Check("左", true) || Check("右", false);   // 右は評価されない
Console.WriteLine(r2);

// 短絡評価の使い道: 先に安全かどうかを確かめる
int divisor = 0;
bool ok = divisor != 0 && 10 / divisor > 1;           // 0 で割る式は実行されない
Console.WriteLine(ok);
