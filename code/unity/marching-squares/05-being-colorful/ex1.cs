// 隅の状態を A・B・C・D の順に渡す。0 は空いた隅
Show(2, 2, 3, 1);
Show(0, 3, 3, 0);
Show(3, 0, 3, 2);
Show(1, 2, 2, 2);
Show(2, 0, 1, 0);
Show(3, 1, 0, 2);

// 状態が 0〜3 の組み合わせを、すべて振り直す
List<string> patterns = [];
for (int i = 0; i < 256; i++)
    patterns.Add(GetPattern([i / 64, i / 16 % 4, i / 4 % 4, i % 4]));
patterns = patterns.Distinct().Order().ToList();
Console.WriteLine($"[全部で {patterns.Count} 通り]");
for (int i = 0; i < patterns.Count; i += 5)
    Console.WriteLine(string.Join(' ', patterns.Skip(i).Take(5)));

static void Show(int a, int b, int c, int d) =>
    Console.WriteLine($"{a}{b}{c}{d} は {GetPattern([a, b, c, d])}");

static string GetPattern(int[] states)
{
    List<int> seen = []; // これまでに出た状態を、出た順に並べる
    string pattern = "";
    foreach (int state in states)
    {
        if (!seen.Contains(state)) seen.Add(state);
        pattern += seen.IndexOf(state);
    }
    return pattern;
}
