// 係数は同じままで、ずらす量だけを変えて比べます。
ShowSequence(0.618f, 0f);
ShowSequence(0.618f, 0.25f);

static void ShowSequence(float factor, float offset)
{
    Console.WriteLine(FormattableString.Invariant($"ずらし {offset:F2}"));
    string line = "値";
    for (int id = 1; id <= 3; id++)
    {
        // TODO: 番号 id に係数とずらす量を使い、小数部分を取る前の値を求める
        float raw = 0f;
        // TODO: raw の小数部分だけを残す
        float value = raw;

        line += FormattableString.Invariant($" {value:F3}");
    }
    Console.WriteLine(line);
}
