double angle = 90 * Math.PI / 180;
// +z 軸のまわり。四つの数のうち x と y は 0。
double z = Math.Sin(angle / 2), w = Math.Cos(angle / 2);
double x = 1 - 2 * z * z;
double y = 2 * z * w;
Console.WriteLine(FormattableString.Invariant($"z={z:0.000} w={w:0.000}"));
// 表示用に、ごく小さな誤差をゼロにそろえる
if (Math.Abs(x) < 1e-10) x = 0;
if (Math.Abs(y) < 1e-10) y = 0;
Console.WriteLine(FormattableString.Invariant($"先端 ({x:0.00}, {y:0.00})"));
