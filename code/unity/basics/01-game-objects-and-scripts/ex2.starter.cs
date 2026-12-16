// いつ動かしても同じ答えになるように、決まった時刻を使います。
// かっこの中は、日・時・分・秒・ミリ秒の順です。
ShowHands(new TimeSpan(0, 1, 30, 20, 0));
ShowHands(new TimeSpan(0, 10, 8, 30, 500));

static float HoursAngle(TimeSpan time)
{
    // TODO: 時針の角度を返す
    return 0f;
}

static float MinutesAngle(TimeSpan time)
{
    // TODO: 分針の角度を返す
    return 0f;
}

static float SecondsAngle(TimeSpan time)
{
    // TODO: 秒針の角度を返す
    return 0f;
}

static void ShowHands(TimeSpan time)
{
    // 360 度で割った余りなら、何周した針も 1 周以内の角度になる
    float hours = HoursAngle(time) % 360f;
    float minutes = MinutesAngle(time) % 360f;
    float seconds = SecondsAngle(time) % 360f;
    Console.WriteLine(FormattableString.Invariant(
        $"時針 {hours:F2} 度、分針 {minutes:F2} 度、秒針 {seconds:F2} 度"));
}
