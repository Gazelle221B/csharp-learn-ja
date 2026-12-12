// お知らせを出す代わりに、列(Queue)の後ろに積みます。積むのは一瞬で終わります。
// 画面の係は、毎フレーム Update で前から取り出し、1 フレームに 2 個まで出します。
string[] frames = { "t", "ccccl", "", "" };
NoticeQueue notices = new NoticeQueue();

for (int frame = 1; frame <= frames.Length; frame++)
{
    Console.WriteLine($"{frame} フレーム目");
    foreach (char code in frames[frame - 1])
    {
        notices.Send(Notice(code));
    }
    notices.Update();
}

string Notice(char code) => code switch
{
    't' => "宝箱を開けた",
    'c' => "コインを拾った",
    _ => "レベルが上がった",
};

class NoticeQueue
{
    const int MaxPerFrame = 2;
    readonly Queue<string> waiting = new Queue<string>();

    public void Send(string text) => waiting.Enqueue(text);

    public void Update()
    {
        int shown = 0;
        while (waiting.Count > 0 && shown < MaxPerFrame)
        {
            Console.WriteLine($"  画面: {waiting.Dequeue()}");
            shown++;
        }
        Console.WriteLine($"  → このフレームに {shown} 個、待っている {waiting.Count} 個");
    }
}
