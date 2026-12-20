var day = new DateOnly(2027, 1, 31);
var opens = new TimeOnly(22, 30);
TimeSpan length = TimeSpan.FromMinutes(150);

Console.WriteLine($"開催日: {day:yyyy-MM-dd}");
Console.WriteLine($"終わり: {opens.Add(length):HH:mm}");
Console.WriteLine($"1か月後: {day.AddMonths(1):yyyy-MM-dd}");
Console.WriteLine($"Minutes: {length.Minutes}");
Console.WriteLine($"TotalMinutes: {length.TotalMinutes}");
