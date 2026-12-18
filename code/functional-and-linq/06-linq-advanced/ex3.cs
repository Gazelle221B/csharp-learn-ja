// 緑のチームには、まだ誰もいない
List<Team> teams =
[
    new("赤", ["ア", "イ"]),
    new("青", ["ウ"]),
    new("緑", []),
    new("黄", ["エ", "オ", "カ"]),
];

IEnumerable<string> everyone = teams.SelectMany(t => t.Members);
IEnumerable<string> bigTeams = teams.Where(t => t.Members.Length >= 2).Select(t => t.Name);

// 確かめる側(書き換えない)。あとから足したチームも、取り出すときに入るかを確かめる
Console.WriteLine(string.Join(",", everyone));
Console.WriteLine(string.Join(",", bigTeams));
teams.Add(new("白", ["キ", "ク"]));
Console.WriteLine(string.Join(",", everyone));
Console.WriteLine(string.Join(",", bigTeams));

record Team(string Name, string[] Members);
