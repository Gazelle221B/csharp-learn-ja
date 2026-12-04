string first = "10";
string second = "abc";
bool firstOk = int.TryParse(first, out int firstNumber);
bool secondOk = int.TryParse(second, out int secondNumber);
Console.WriteLine($"{firstOk} {firstNumber}");
Console.WriteLine($"{secondOk} {secondNumber}");
