Func<string, string> mark = s => "丘 " + s;
Func<string, string> frame = s => $"【{s}】";
string text = "2枚";
Console.WriteLine(frame(mark(text)));
Console.WriteLine(mark(frame(text)));
