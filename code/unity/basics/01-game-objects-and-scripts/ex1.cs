const float hoursToDegrees = -30f;
const float minutesToDegrees = -6f;
Console.WriteLine(FormattableString.Invariant(
    $"1 時間 {hoursToDegrees:F0} 度、1 分 {minutesToDegrees:F0} 度"));

ShowHands(3, 20);
ShowHands(10, 45);

void ShowHands(int hour, int minute)
{
    // 時は時針、分は分針の係数と組み合わせる
    float hoursAngle = hoursToDegrees * hour;
    float minutesAngle = minutesToDegrees * minute;

    Console.WriteLine($"{hour} 時 {minute} 分");
    Console.WriteLine(FormattableString.Invariant(
        $"時針 {hoursAngle:F0} 度、分針 {minutesAngle:F0} 度"));
}
