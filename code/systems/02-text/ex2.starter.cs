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
    // TODO: EnumerateRunes で 1 文字ずつ取り出し、
    //       足すと limit を超える手前まで kept に足す
    return kept;
}
