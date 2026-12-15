// 同じメモ帳を 2 つ開く。打つ文字も、どこまで打ったかも別々
App[] apps = [new("メモ帳1", "買い物"), new("メモ帳2", "日記")];

int time = 0;
while (apps.Any(app => !app.Finished))
{
    foreach (App app in apps)
    {
        if (app.Finished) continue;
        app.TypeNext();
        Console.WriteLine($"{time}: {app.Name} の中身「{app.Text}」");
        time++;
    }
}

// プログラムは 1 つでも、動いている物ごとに主記憶の中身は別になる
class App(string name, string script)
{
    private int next;   // 次に打つ文字の番号

    public string Name { get; } = name;
    public string Text { get; private set; } = "";
    public bool Finished => next == script.Length;

    public void TypeNext()
    {
        Text += script[next];
        next++;
    }
}
