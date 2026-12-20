var start = new DateTimeOffset(2027, 8, 12, 20, 0, 0, TimeSpan.FromHours(9));

// 東京から見て、1つ目は当日の17:30、2つ目は2日前の23:00
var parisNow = new DateTimeOffset(2027, 8, 12, 10, 30, 0, TimeSpan.FromHours(2));
var hawaiiNow = new DateTimeOffset(2027, 8, 10, 4, 0, 0, TimeSpan.FromHours(-10));
Console.WriteLine(Announce(start, parisNow));
Console.WriteLine(Announce(start, hawaiiNow));

string Announce(DateTimeOffset opening, DateTimeOffset now)
{
    // TODO: opening を、now と同じずれの時計で読んだ値にする
    DateTimeOffset local = opening;
    // TODO: now から opening までの長さを、全体で何分かにする
    double minutes = 0;
    return FormattableString.Invariant(
        $"開始 {local:MM-dd HH:mm}\nあと {minutes} 分");
}
