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
    public abstract string Wrap(string text);

    // 共通の処理。囲み方は派生クラスに任せる
    public void Print(string text)
    {
        string line = Wrap(text);
        Console.WriteLine($"{line} ({line.Length} 文字)");
    }
}

class StarFrame : Frame
{
    public override string Wrap(string text) => $"★{text}★";
}

class BoxFrame : Frame
{
    public override string Wrap(string text) => $"[{text}]";
}
