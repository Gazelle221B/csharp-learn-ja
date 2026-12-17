Show(new Settings("ja", 14, false));
Show(new Settings("en", 20, true));
Show(new Settings("ja", 20, false));
Show(new Settings("ja", 14, true));
Show(new Settings("ja", 20, true));

void Show(Settings original)
{
    // TODO 1: with 式で、FontSize だけを今より 4 大きくしたコピーにする
    Settings big = original;
    // TODO 2: with 式で、DarkMode だけを逆にしたコピーにする(original から作る)
    Settings toggled = original;

    Console.WriteLine($"元: {original}");
    Console.WriteLine($"大: {big}");
    Console.WriteLine($"逆: {toggled}");
    Console.WriteLine($"元と違う: {original != big}, {original != toggled}");
}

record Settings(string Lang, int FontSize, bool DarkMode);
