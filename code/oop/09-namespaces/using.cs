global using System.Text;

using static System.Math;
using Point = (int X, int Y);
using AlphaLogger = Alpha.Logger;
using BetaLogger = Beta.Logger;

// global using System.Text; のおかげで、StringBuilder をそのまま書ける
StringBuilder sb = new();
sb.Append("ab").Append("cd");
Console.WriteLine(sb);

// using static: 静的メンバーを、型名なしで呼べる
Console.WriteLine(Max(3, 8));
Console.WriteLine(Abs(-5));

// 別名: 長い型や、タプルの型に名前を付けられる
Point p = (3, 4);
Console.WriteLine($"{p.X}, {p.Y}");

// 同じ名前の型が 2 つあるとき、別名で区別できる
Console.WriteLine(new AlphaLogger().Name);
Console.WriteLine(new BetaLogger().Name);

namespace Alpha
{
    class Logger
    {
        public string Name => "Alpha のロガー";
    }
}

namespace Beta
{
    class Logger
    {
        public string Name => "Beta のロガー";
    }
}
