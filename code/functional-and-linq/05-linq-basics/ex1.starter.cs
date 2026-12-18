// ちょうど 60 点と、1 点足りない 59 点もある
int[] scores = [72, 45, 88, 60, 95, 31, 59, 100];

// TODO: 60 点以上の点数だけを Where で選び、元の順序のまま残す
var passed = scores;

// 確かめる側(書き換えない)
Console.WriteLine(string.Join(",", passed));
