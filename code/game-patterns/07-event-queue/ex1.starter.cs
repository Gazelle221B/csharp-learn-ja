// 画面の係を、1 フレームに 3 個まで出すようにします。TODO を書いてください。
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
    const int MaxPerFrame = 3;
    readonly Queue<string> waiting = new Queue<string>();

    public void Send(string text) => waiting.Enqueue(text);

    public void Update()
    {
        int shown = 0;
        // TODO: 待っているお知らせがあり、shown が MaxPerFrame より少ないあいだ、
        //       前から 1 個取り出して「  画面: ○○」と表示し、shown を 1 増やす
        Console.WriteLine($"  → このフレームに {shown} 個、待っている {waiting.Count} 個");
    }
}
