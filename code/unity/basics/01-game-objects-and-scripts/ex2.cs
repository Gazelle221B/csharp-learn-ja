// いつ動かしても同じ答えになるように、決まった時刻を使います。
// TimeSpan のかっこの中は、日・時・分・秒・ミリ秒の順です。
ShowHands("1 時 30 分 20 秒", new TimeSpan(0, 1, 30, 20, 0));
ShowHands("10 時 8 分 30.5 秒", new TimeSpan(0, 10, 8, 30, 500));

static float HoursAngle(TimeSpan time)
{
    // 12 時間で 1 周なので、1 時間は 30 度。右回りは負
    return -30f * (float)time.TotalHours;
}

static float MinutesAngle(TimeSpan time)
{
    // 60 分で 1 周なので、1 分は 6 度
    return -6f * (float)time.TotalMinutes;
}

static float SecondsAngle(TimeSpan time)
{
    // 60 秒で 1 周なので、1 秒も 6 度
    return -6f * (float)time.TotalSeconds;
}

static void ShowHands(string name, TimeSpan time)
{
    // 360 度で割った余りなら、何周した針も 1 周以内の角度になる
    float hours = HoursAngle(time) % 360f;
    float minutes = MinutesAngle(time) % 360f;
    float seconds = SecondsAngle(time) % 360f;
    Console.WriteLine(name);
    Console.WriteLine(FormattableString.Invariant($"時針 {hours:F2} 度"));
    Console.WriteLine(FormattableString.Invariant($"分針 {minutes:F2} 度"));
    Console.WriteLine(FormattableString.Invariant($"秒針 {seconds:F2} 度"));
}
