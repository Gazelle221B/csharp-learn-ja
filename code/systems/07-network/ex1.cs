// 「こんにちは」を 4 つに分けて送った。届いた順はばらばら
(int Seq, string Text)[] arrived =
    [(1, "んに"), (0, "こ"), (3, "は"), (1, "んに"), (2, "ち")];
int next = 0;
var held = new Dictionary<int, string>();
foreach ((int seq, string text) in arrived)
{
    if (seq < next)
    {
        Console.WriteLine($"{seq} 番: 受け取り済み");
        continue;
    }
    string ready = "";
    held[seq] = text;
    while (held.Remove(next, out string? part))
    {
        ready += part;
        next++;
    }
    Console.WriteLine($"{seq} 番: 「{ready}」");
}
