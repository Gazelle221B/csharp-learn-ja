// 緑のチームには、まだ誰もいない
List<Team> teams =
[
    new("赤", ["ア", "イ"]),
    new("青", ["ウ"]),
    new("緑", []),
    new("黄", ["エ", "オ", "カ"]),
];

// TODO 1: SelectMany で、全チームのメンバーを 1 本の並びにする
IEnumerable<string> everyone = [];
// TODO 2: メンバーが 2 人以上のチームの名前だけを集める。
//         どちらもリストに保存せず、取り出すたびに teams から作り直すようにする
IEnumerable<string> bigTeams = [];

// 確かめる側(書き換えない)。あとから足したチームも、取り出すときに入るかを確かめる
Console.WriteLine(string.Join(",", everyone));
Console.WriteLine(string.Join(",", bigTeams));
teams.Add(new("白", ["キ", "ク"]));
Console.WriteLine(string.Join(",", everyone));
Console.WriteLine(string.Join(",", bigTeams));

record Team(string Name, string[] Members);
