var start = new DateTimeOffset(2027, 8, 12, 20, 0, 0, TimeSpan.FromHours(9));

// 東京から見て、1つ目は当日の17:30、2つ目は2日前の23:00
var parisNow = new DateTimeOffset(2027, 8, 12, 10, 30, 0, TimeSpan.FromHours(2));
var hawaiiNow = new DateTimeOffset(2027, 8, 10, 4, 0, 0, TimeSpan.FromHours(-10));
Console.WriteLine(Announce(start, parisNow));
Console.WriteLine(Announce(start, hawaiiNow));

string Announce(DateTimeOffset opening, DateTimeOffset now)
{
    DateTimeOffset local = opening.ToOffset(now.Offset);
    double minutes = (opening - now).TotalMinutes;
    return FormattableString.Invariant(
        $"開始 {local:MM-dd HH:mm}\nあと {minutes} 分");
}
