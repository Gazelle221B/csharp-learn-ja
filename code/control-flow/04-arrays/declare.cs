// 配列の宣言と初期化。型の後ろに [] を付ける。
int[] scores = new int[3];        // 要素数 3。すべて既定値の 0 になる
scores[0] = 80;
scores[1] = 65;
scores[2] = 92;

// 初期値を並べて作る(要素数は並べた数から決まる)。
string[] fruits = { "りんご", "みかん", "ぶどう" };

// コレクション式でも書ける(C# 12 以降)。
double[] rates = [0.5, 1.25, 2.0];

Console.WriteLine($"scores の要素数: {scores.Length}");
Console.WriteLine($"先頭: {scores[0]}、最後: {scores[scores.Length - 1]}");
Console.WriteLine($"fruits[1] = {fruits[1]}");
Console.WriteLine($"rates[2] = {rates[2]}");

// 添字で書き換えられる。
fruits[1] = "もも";
Console.WriteLine($"書き換え後の fruits[1] = {fruits[1]}");

// 要素の型ごとの既定値(new で作った直後の値)。
bool[] flags = new bool[2];
string[] names = new string[2];
Console.WriteLine($"bool の既定値: {flags[0]}");
Console.WriteLine($"string の既定値は null: {names[0] is null}");
