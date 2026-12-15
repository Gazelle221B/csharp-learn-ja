string place = "丘";
Func<string, string> live = s => $"{place} {s}";
var saved = Prefix(place);
place = "川";
Console.WriteLine(live("2枚"));
Console.WriteLine(saved("2枚"));

static Func<string, string> Prefix(string mark) =>
    s => $"{mark} {s}";
