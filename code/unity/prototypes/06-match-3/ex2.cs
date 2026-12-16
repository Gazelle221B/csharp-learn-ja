// 幅 8 の横の列です。文字は A から G の種類、. は空を表します。
ShowMatches("AAABCCCC");
ShowMatches("BAAAACBB");
ShowMatches("...EFFFE");
ShowMatches("DDDGGGDD");
ShowMatches("GGGGGGGG");
ShowMatches("ABABBABA");
ShowMatches("AAAB....");
ShowMatches("AAA.BCCC");
ShowMatches("A...BBBC");
ShowMatches("AA.ABCDE");
ShowMatches("GGGG.AAA");

static List<Match> FindMatches(string line)
{
    List<Match> matches = new List<Match>();
    int start = 0;
    // 列の最後まで続く並びも記録するため、一つ先の番号まで進める
    for (int x = 1; x <= line.Length; x++)
    {
        if (x < line.Length && line[x] == line[start]) continue;

        int length = x - start;
        if (length >= 3 && line[start] != '.')
            matches.Add(new Match { Start = start, Length = length });
        start = x;
    }
    return matches;
}

static void ShowMatches(string line)
{
    Console.WriteLine(line);
    List<Match> matches = FindMatches(line);
    if (matches.Count == 0) Console.WriteLine("  なし");
    foreach (Match match in matches)
        Console.WriteLine($"  {match.Start} 番から {match.Length} 枚");
}

struct Match
{
    public int Start, Length;
}
