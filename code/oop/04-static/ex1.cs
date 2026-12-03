Console.WriteLine(Converter.ToFahrenheit(100));
Console.WriteLine(Converter.ToFahrenheit(0));
Console.WriteLine(Converter.ToFahrenheit(37));

static class Converter
{
    public static int ToFahrenheit(int c)
    {
        return c * 9 / 5 + 32;
    }
}
