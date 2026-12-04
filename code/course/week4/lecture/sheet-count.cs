int visitors = 26;
int stickersPerSheet = 12;
double sheets = (double)visitors / stickersPerSheet;

Console.WriteLine($"用意するシート: {Math.Ceiling(sheets)} 枚");
