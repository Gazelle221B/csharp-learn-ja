var day = new DateOnly(2027, 1, 31);
var opens = new TimeOnly(22, 30);
TimeSpan length = TimeSpan.FromMinutes(150);

// 年の数え方や「:」が、PC の設定で変わらないようにする
Console.WriteLine(FormattableString.Invariant($"開催日: {day:yyyy-MM-dd}"));
Console.WriteLine(FormattableString.Invariant(
    $"終わり: {opens.Add(length):HH:mm}"));
Console.WriteLine(FormattableString.Invariant(
    $"1か月後: {day.AddMonths(1):yyyy-MM-dd}"));
Console.WriteLine($"Minutes: {length.Minutes}");
Console.WriteLine($"TotalMinutes: {length.TotalMinutes}");
