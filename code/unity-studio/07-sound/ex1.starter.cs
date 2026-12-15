Show(100, false);
Show(50, false);
Show(50, true);
Show(0, true);

void Show(int percent, bool speaking)
{
    double db = ToDb(percent);
    // TODO: 説明中なら 12 下げる。-80 より下にはしない
    string scene = speaking ? "説明中" : "ふだん";
    Console.WriteLine(FormattableString.Invariant(
        $"設定 {percent}% {scene}: {db:0.0} dB"));
}

double ToDb(int percent)
{
    // TODO: 0 は -80、ほかは 20 * Math.Log10(割合)
    return 0;
}
