// out は「結果を返すための引数」、in は「読み取り専用で渡す大きな値」。
if (TryDivide(17, 5, out int quotient, out int remainder))
{
    Console.WriteLine($"17 / 5 = {quotient} あまり {remainder}");
}

if (!TryDivide(1, 0, out _, out _))   // 使わない out は _ で捨てられる
{
    Console.WriteLine("0 では割れません");
}

var big = new Vec3(3, 4, 12);
Console.WriteLine($"長さ: {Length(in big)}");

bool TryDivide(int a, int b, out int q, out int r)
{
    if (b == 0)
    {
        q = 0;   // out 引数は戻る前に必ず代入する
        r = 0;
        return false;
    }
    q = a / b;
    r = a % b;
    return true;
}

double Length(in Vec3 v)
{
    // v = default;  // in 引数には代入できない(コンパイルエラー)
    return Math.Sqrt(v.X * v.X + v.Y * v.Y + v.Z * v.Z);
}

readonly struct Vec3(double x, double y, double z)
{
    public double X { get; } = x;
    public double Y { get; } = y;
    public double Z { get; } = z;
}
