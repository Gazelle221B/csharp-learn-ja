// ちょうど 60 点と、1 点足りない 59 点もある
int[] scores = [72, 45, 88, 60, 95, 31, 59, 100];

var passed = scores.Where(s => s >= 60);

// 確かめる側(書き換えない)
Console.WriteLine(string.Join(",", passed));
