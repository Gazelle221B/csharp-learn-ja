using System.Text;

string title = "いちご🍓ケーキ";
int[] limits = [9, 10, 13, 100];
foreach (int limit in limits)
{
    string kept = Fit(title, limit);
    int size = Encoding.UTF8.GetByteCount(kept);
    Console.WriteLine($"{limit} バイト以内: {kept} ({size})");
}

// 文字を途中で切らず、UTF-8 で limit バイト以内に収める
string Fit(string text, int limit)
{
    string kept = "";
    int used = 0;
    foreach (Rune r in text.EnumerateRunes())
    {
        if (used + r.Utf8SequenceLength > limit) break;
        kept += r.ToString();
        used += r.Utf8SequenceLength;
    }
    return kept;
}
