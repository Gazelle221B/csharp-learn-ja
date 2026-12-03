// C# 14 の field キーワード: 自動実装プロパティの裏のフィールドを指す
Gauge g = new Gauge();
g.Level = 70;
Console.WriteLine(g.Level);

g.Level = 250;              // 上限 100 に丸められる
Console.WriteLine(g.Level);

g.Level = -4;               // 下限 0 に丸められる
Console.WriteLine(g.Level);

Label label = new Label { Text = "  hello  " };
Console.WriteLine($"[{label.Text}]");

class Gauge
{
    // 専用のフィールドを宣言しなくても、field で裏の値を読み書きできる
    public int Level
    {
        get;
        set => field = Math.Clamp(value, 0, 100);
    }
}

class Label
{
    public string Text
    {
        get;
        set => field = value.Trim();    // 代入時に前後の空白を取る
    } = "";
}
