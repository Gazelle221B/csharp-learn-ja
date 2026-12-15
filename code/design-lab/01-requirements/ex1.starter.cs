foreach (int want in new[] { 0, 1, 2, 3, 4 })
    Console.WriteLine($"{want}枚 → {Decide(2, want)}");

static string Decide(int left, int want)
{
    // TODO: 先に希望枚数を調べ、次に残りと比べる
    return "未判定";
}
