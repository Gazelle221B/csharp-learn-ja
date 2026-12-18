// ちょうど 60 点と、1 点足りない 59 点もある
List<int> scores = [72, 45, 88, 60, 95, 31, 59, 100];

// TODO: 60 点以上の点数だけを Where で選び、元の順序のまま残す。
//       リストに保存せず、取り出すたびに scores から選び直すようにする
var passed = scores;

// 確かめる側(書き換えない)。あとから足した点数も、取り出すときに選ばれるかを確かめる
Console.WriteLine(string.Join(",", passed));
scores.Add(61);
scores.Add(12);
Console.WriteLine(string.Join(",", passed));
