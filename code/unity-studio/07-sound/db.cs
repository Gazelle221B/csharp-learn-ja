foreach (int percent in new[] { 100, 50, 10, 1, 0 })
{
    double good = percent == 0
        ? -80 : Math.Max(-80, 20 * Math.Log10(percent / 100.0));
    double wrong = -80 + 80 * percent / 100.0;
    Console.WriteLine(FormattableString.Invariant(
        $"{percent}%: 換算 {good:0.0} dB、等分 {wrong:0.0} dB"));
}
