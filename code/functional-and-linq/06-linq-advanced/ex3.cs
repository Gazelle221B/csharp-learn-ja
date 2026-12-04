Team[] teams =
[
    new("赤", ["ア", "イ"]),
    new("青", ["ウ"]),
    new("黄", ["エ", "オ", "カ"]),
];

Console.WriteLine(string.Join(",", teams.SelectMany(t => t.Members)));
Console.WriteLine(string.Join(",", teams.Where(t => t.Members.Length >= 2).Select(t => t.Name)));

record Team(string Name, string[] Members);
