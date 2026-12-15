// 文を 3 文字ずつに分け、番号を付けて送る
string[] parts = ["おはよ", "うござ", "います"];
// 網での出来事。1 番は途中で消え、出し直した分が最後に届く
(int Seq, bool Lost)[] network =
    [(0, false), (1, true), (2, false), (1, false), (0, false)];

int next = 0;                                 // 次に渡す番号
var held = new Dictionary<int, string>();     // 順番を待っている分
string received = "";
foreach ((int seq, bool lost) in network)
{
    if (lost)
    {
        Console.WriteLine($"{seq} 番は途中で消えた");
        continue;
    }
    if (seq < next)
    {
        Console.WriteLine($"{seq} 番は受け取り済み。捨てる");
        continue;
    }

    held[seq] = parts[seq];
    string ready = "";
    while (held.Remove(next, out string? text))   // 続きがそろった分だけ
    {
        ready += text;
        next++;
    }
    received += ready;
    Console.WriteLine(ready == ""
        ? $"{seq} 番が届く → {next} 番を待って取っておく"
        : $"{seq} 番が届く → アプリへ「{ready}」");
}
Console.WriteLine($"アプリが受け取った文: {received}");
