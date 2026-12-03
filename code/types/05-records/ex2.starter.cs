var base1 = new Settings("ja", 14, false);

// TODO: with 式で、FontSize を 18 にした設定 big を作る
// TODO: with 式で、DarkMode を true にした設定 dark を作る(base1 から)
var big = base1;
var dark = base1;

Console.WriteLine(base1);
Console.WriteLine(big);
Console.WriteLine(dark);

record Settings(string Language, int FontSize, bool DarkMode);
