// static クラス: インスタンスを作らず、メソッドをまとめて置く入れ物
Console.WriteLine(Temperature.ToFahrenheit(100));
Console.WriteLine(Temperature.ToCelsius(32));

// 標準ライブラリの Math も static クラス
Console.WriteLine(Math.Max(3, 8));
Console.WriteLine(Math.Sqrt(81));
Console.WriteLine(Math.Abs(-4.5));

// Math m = new Math();   // コンパイルエラー: static クラスは new できない

static class Temperature
{
    public static double ToFahrenheit(double celsius)
    {
        return celsius * 9 / 5 + 32;
    }

    public static double ToCelsius(double fahrenheit)
    {
        return (fahrenheit - 32) * 5 / 9;
    }
}
