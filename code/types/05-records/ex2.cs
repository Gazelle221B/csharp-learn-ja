Show(new Settings("ja", 14, false));
Show(new Settings("en", 20, true));
Show(new Settings("ja", 20, false));
Show(new Settings("ja", 14, true));
Show(new Settings("ja", 20, true));

void Show(Settings original)
{
    Settings big = original with { FontSize = original.FontSize + 4 };
    Settings toggled = original with { DarkMode = !original.DarkMode };

    Console.WriteLine($"元: {original}");
    Console.WriteLine($"大: {big}");
    Console.WriteLine($"逆: {toggled}");
    Console.WriteLine($"元と違う: {original != big}, {original != toggled}");
}

record Settings(string Lang, int FontSize, bool DarkMode);
