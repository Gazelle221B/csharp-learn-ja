int[] scores = [72, 45, 88, 60, 95, 31];

var passed = scores.Where(s => s >= 60);

Console.WriteLine(string.Join(",", passed));
