var tokyo = new DateTimeOffset(2027, 3, 20, 21, 0, 0, TimeSpan.FromHours(9));
var hawaii = new DateTimeOffset(2027, 3, 20, 2, 0, 0, TimeSpan.FromHours(-10));

Console.WriteLine($"等しい? {tokyo == hawaii}");
Console.WriteLine($"差: {(tokyo - hawaii).TotalHours} 時間");
Console.WriteLine(FormattableString.Invariant(
    $"UTC: {tokyo.ToUniversalTime():yyyy-MM-dd HH:mm}"));

// 同じ瞬間を、UTC より1時間進んだ場所の時計で読む
DateTimeOffset paris = tokyo.ToOffset(TimeSpan.FromHours(1));
Console.WriteLine(FormattableString.Invariant(
    $"パリ: {paris:yyyy-MM-dd HH:mm}"));
