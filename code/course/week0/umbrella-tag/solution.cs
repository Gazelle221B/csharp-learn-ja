Console.WriteLine("持ち主の名前を入力してください。");
string name = Console.ReadLine() ?? "";
string labelName = name.Trim();

Console.WriteLine($"かさ札[{labelName}]");
