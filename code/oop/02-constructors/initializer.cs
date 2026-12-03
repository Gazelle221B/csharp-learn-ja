// オブジェクト初期化子: new のあとの { } でメンバーに値を入れる
Settings s = new Settings
{
    Title = "メモ帳",
    FontSize = 14,
    Dark = true,
};

s.Show();

// 初期化子を使わない書き方と同じ意味
Settings t = new Settings();
t.Title = "電卓";
t.FontSize = 12;
t.Show();

class Settings
{
    public string Title = "無題";
    public int FontSize = 10;
    public bool Dark;

    public void Show()
    {
        Console.WriteLine($"{Title}, {FontSize}pt, ダーク={Dark}");
    }
}
