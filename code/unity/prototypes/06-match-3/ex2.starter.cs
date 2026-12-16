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
    // TODO: 同じ文字が 3 つ以上続く場所を、左から順に記録する。
    //       空を表す . は記録しない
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
