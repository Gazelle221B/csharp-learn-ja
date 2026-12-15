foreach (int want in new[] { 0, 1, 2, 3, 4 })
    Console.WriteLine($"{want}枚 → {Decide(2, want)}");

static string Decide(int left, int want)
{
    if (want < 1 || want > 3) return "範囲外";
    return want <= left ? "受付" : "不足";
}
