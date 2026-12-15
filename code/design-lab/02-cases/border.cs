var cases = new[] { (0, false), (1, true), (2, true), (3, true), (4, false) };
foreach (var (want, expected) in cases)
{
    bool actual = Allowed(want);
    string result = actual == expected ? "一致" : "不一致";
    Console.WriteLine($"{want}枚 {result} 期待{expected} 実際{actual}");
}

static bool Allowed(int want) => want >= 1 && want < 3;
