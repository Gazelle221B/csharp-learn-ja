// 小数点より下に 4 ビットだけ使うと、目盛りは 1/16 ごとになる
decimal[] wanted = [0.25m, 0.1m, 0.3m];
foreach (decimal x in wanted)
{
    decimal steps = Math.Round(x * 16);   // 一番近い目盛りの番号
    decimal stored = steps / 16;
    Console.WriteLine($"{x} → {steps}/16 = {stored} (ずれ {stored - x})");
}

// double も同じ。0.1 は、すぐそばの目盛りに置き換えて保存されている
Console.WriteLine(0.1.ToString("F20"));
