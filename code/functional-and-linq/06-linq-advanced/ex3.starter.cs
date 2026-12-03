Team[] teams =
[
    new("赤", ["ア", "イ"]),
    new("青", ["ウ"]),
    new("黄", ["エ", "オ", "カ"]),
];

// TODO: SelectMany で全チームのメンバーを 1 本にして、
//       「,」区切りで 1 行に表示する
Console.WriteLine(teams.Length);

// TODO: メンバー数が 2 人以上のチーム名を、「,」区切りで 1 行に表示する

record Team(string Name, string[] Members);
