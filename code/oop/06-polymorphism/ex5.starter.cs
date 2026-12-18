// 確かめる側(書き換えない)。Frame 型の変数から Print を呼ぶ
Frame[] frames = [new StarFrame(), new BoxFrame()];
string[] words = ["夏", "おはよう"];

foreach (Frame frame in frames)
{
    foreach (string word in words)
    {
        frame.Print(word);
    }
}

abstract class Frame
{
    // TODO 1: 処理を書かない abstract メソッドにする
    public string Wrap(string text) => text;

    // 共通の処理。囲み方は派生クラスに任せる
    public void Print(string text)
    {
        string line = Wrap(text);
        Console.WriteLine($"{line} ({line.Length} 文字)");
    }
}

// TODO 2: 言葉の両側に ★ を付けて返す
class StarFrame : Frame
{
}

// TODO 3: 言葉を [ と ] ではさんで返す
class BoxFrame : Frame
{
}
