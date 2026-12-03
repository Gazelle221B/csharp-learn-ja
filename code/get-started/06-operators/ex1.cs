int seconds = 3725;
int hours = seconds / 3600;
int minutes = seconds % 3600 / 60;
int rest = seconds % 60;
Console.WriteLine($"{hours} 時間 {minutes} 分 {rest} 秒");
