string draft = Console.ReadLine() ?? "";
string notice = draft.Replace("*", "★");
notice = notice.Replace("~", "〜");

Console.WriteLine($"回覧[{notice}]");
