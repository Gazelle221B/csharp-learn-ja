var base1 = new Settings("ja", 14, false);

var big = base1 with { FontSize = 18 };
var dark = base1 with { DarkMode = true };

Console.WriteLine(base1);
Console.WriteLine(big);
Console.WriteLine(dark);

record Settings(string Language, int FontSize, bool DarkMode);
