// ちょうど 60 点と、1 点足りない 59 点もある
List<int> scores = [72, 45, 88, 60, 95, 31, 59, 100];

var passed = scores.Where(s => s >= 60);

// 確かめる側(書き換えない)。あとから足した点数も、取り出すときに選ばれるかを確かめる
Console.WriteLine(string.Join(",", passed));
scores.Add(61);
scores.Add(12);
Console.WriteLine(string.Join(",", passed));
