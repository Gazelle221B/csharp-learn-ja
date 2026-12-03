Report report = new("月次");
report.Print();

// partial: 1 つのクラスを、複数の宣言に分けて書ける。
// 通常は別々のファイルに置く(ここでは 1 ファイルに並べている)。
partial class Report(string title)
{
    public string Title => title;
}

partial class Report
{
    public void Print() => Console.WriteLine($"レポート: {Title}");
}
