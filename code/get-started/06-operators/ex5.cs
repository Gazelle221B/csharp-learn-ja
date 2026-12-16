int candies = 20;
int a = 4;   // A 組の人数
int b = 8;   // B 組の人数
int c = 0;   // C 組は全員お休み
int d = 3;   // D 組の人数
// 先に 0 でないと確かめるので、C 組では割り算が省かれる
bool okA = a != 0 && candies / a >= 5;
bool okB = b != 0 && candies / b >= 5;
bool okC = c != 0 && candies / c >= 5;
bool okD = d != 0 && candies / d >= 5;
Console.WriteLine($"A 組: {okA}");
Console.WriteLine($"B 組: {okB}");
Console.WriteLine($"C 組: {okC}");
Console.WriteLine($"D 組: {okD}");
