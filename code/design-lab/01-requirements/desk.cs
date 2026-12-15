foreach (int want in new[] { 2, 3, 0, 4 })
{
    int left = 2;
    string message = Reply(left, want);
    Console.WriteLine($"{want}枚 → {message}");
}

static string Reply(int left, int want)
{
    if (want < 1 || want > 3) return "枚数を確認";
    if (want > left) return "不足";
    return $"受付、残り{left - want}枚";
}
