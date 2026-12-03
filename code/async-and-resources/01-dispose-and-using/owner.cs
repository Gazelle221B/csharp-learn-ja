// 破棄が必要なものを「持っている」クラスは、自分も IDisposable にして中身を破棄する
using (var report = new Report())
{
    report.AddLine("売上: 120");
    report.AddLine("費用: 80");
    Console.WriteLine(report.Build());
}

sealed class Report : IDisposable
{
    // StringWriter を内部で持つので、Report の Dispose で一緒に破棄する
    private readonly StringWriter _writer = new();

    public void AddLine(string text) => _writer.Write(text + "\n");

    public string Build() => _writer.ToString();

    public void Dispose()
    {
        _writer.Dispose();
        Console.WriteLine("(Report: 内部の StringWriter を破棄した)");
    }
}
