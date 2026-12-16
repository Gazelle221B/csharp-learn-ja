const float hoursToDegrees = -30f;
const float minutesToDegrees = -6f;
Console.WriteLine(FormattableString.Invariant(
    $"1 時間で {hoursToDegrees:F0} 度、1 分で {minutesToDegrees:F0} 度"));

ShowHands(3, 20);
ShowHands(10, 45);

void ShowHands(int hour, int minute)
{
    // TODO: 時針と分針の角度を、掛け算で求める
    float hoursAngle = 0f;
    float minutesAngle = 0f;

    Console.WriteLine(FormattableString.Invariant(
        $"{hour} 時 {minute} 分: 時針 {hoursAngle:F0} 度、分針 {minutesAngle:F0} 度"));
}
