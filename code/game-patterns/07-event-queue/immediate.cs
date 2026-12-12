// 出来事が起きたその場で、お知らせを画面に出します(第6回の通知と同じく、すぐ呼ぶ)。
// t は宝箱、c はコイン、l はレベルアップ。2 フレーム目に出来事が 5 つ重なります。
string[] frames = { "t", "ccccl", "", "" };

for (int frame = 1; frame <= frames.Length; frame++)
{
    Console.WriteLine($"{frame} フレーム目");
    int shown = 0;
    foreach (char code in frames[frame - 1])
    {
        Show(Notice(code));
        shown++;
    }
    Console.WriteLine($"  → このフレームに {shown} 個");
}

void Show(string text) => Console.WriteLine($"  画面: {text}");

string Notice(char code) => code switch
{
    't' => "宝箱を開けた",
    'c' => "コインを拾った",
    _ => "レベルが上がった",
};
