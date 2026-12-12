// お知らせを出した係が、そのついでに新しいお知らせを積むことがあります。
// ここでは「レベル」と「称号」が、互いの知らせに反応して積み合ってしまいます。
Console.WriteLine("空になるまで取り出すと");
Queue<string> waiting = new Queue<string>();
waiting.Enqueue("レベルが上がった");
int handled = 0;
while (waiting.Count > 0)
{
    Handle(waiting, waiting.Dequeue());
    handled++;
    if (handled == 6)
    {
        Console.WriteLine("  …1 フレームが終わらない(6 個で打ち切り)");
        break;
    }
}

Console.WriteLine("フレームの初めに積まれていた数だけ取り出すと");
waiting.Clear();
waiting.Enqueue("レベルが上がった");
for (int frame = 1; frame <= 3; frame++)
{
    int count = waiting.Count; // 取り出す前に数えておく
    for (int i = 0; i < count; i++)
    {
        Handle(waiting, waiting.Dequeue());
    }
    Console.WriteLine($"  {frame} フレーム目が終わった(待っている {waiting.Count} 個)");
}

// 出したお知らせに応じて、別の係が次のお知らせを積みます。
void Handle(Queue<string> waiting, string text)
{
    Console.WriteLine($"  画面: {text}");
    if (text == "レベルが上がった") waiting.Enqueue("称号が増えた");
    if (text == "称号が増えた") waiting.Enqueue("レベルが上がった");
}
