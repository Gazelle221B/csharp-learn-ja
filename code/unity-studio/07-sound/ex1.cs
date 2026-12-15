Show(100, false);
Show(50, false);
Show(50, true);
Show(0, true);

void Show(int percent, bool speaking)
{
    double db = ToDb(percent);
    if (speaking) db = Math.Max(-80, db - 12);
    string scene = speaking ? "説明中" : "ふだん";
    Console.WriteLine(FormattableString.Invariant(
        $"設定 {percent}% {scene}: {db:0.0} dB"));
}

double ToDb(int percent)
{
    if (percent <= 0) return -80;
    return Math.Max(-80, 20 * Math.Log10(percent / 100.0));
}
