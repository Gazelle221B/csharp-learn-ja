string morningText = Console.ReadLine() ?? "0";
string afternoonText = Console.ReadLine() ?? "0";

Console.WriteLine($"文字をつなぐ: {morningText + afternoonText}");

int morning = int.Parse(morningText);
int afternoon = int.Parse(afternoonText);
int total = morning + afternoon;
Console.WriteLine($"数を足す: {total}");
