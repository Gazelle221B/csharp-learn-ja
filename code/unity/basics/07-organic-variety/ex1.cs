// 係数は同じままで、ずらす量だけを変えて比べます。
ShowSequence(0.618f, 0f);
ShowSequence(0.618f, 0.25f);

static void ShowSequence(float factor, float offset)
{
    Console.WriteLine(FormattableString.Invariant($"ずらし {offset:F2}"));
    string line = "値";
    for (int id = 1; id <= 3; id++)
    {
        // ずらす量には番号を掛けず、最後に足す
        float raw = id * factor + offset;
        // 切り捨てた整数を引くと、小数部分だけが残る
        float value = raw - MathF.Floor(raw);

        line += FormattableString.Invariant($" {value:F3}");
    }
    Console.WriteLine(line);
}
