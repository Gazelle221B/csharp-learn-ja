// 文字列を数値に変える
int a = int.Parse("123");
Console.WriteLine(a + 1);

// 成功したかどうかと、整数の結果を別々に受け取る
bool firstOk = int.TryParse("456", out int firstNumber);
Console.WriteLine($"{firstOk} {firstNumber}");

bool secondOk = int.TryParse("12x", out int secondNumber);
Console.WriteLine($"{secondOk} {secondNumber}");

// out var と書くと型は推論される
bool success = double.TryParse("2.5", out var value);
Console.WriteLine($"{success} {value}");

// 数値から文字列へ
string text = 42.ToString();
Console.WriteLine(text + "!");
