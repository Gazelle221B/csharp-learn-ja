ILogger plain = new PlainLogger();
ILogger tagged = new TaggedLogger();

plain.Log("起動");
plain.Warn("ディスク残量が少ない");
tagged.Log("起動");
tagged.Warn("ディスク残量が少ない");

interface ILogger
{
    void Log(string message);

    // 既定の実装。実装クラスは書かなくてもよい
    void Warn(string message) => Log("警告: " + message);
}

class PlainLogger : ILogger
{
    public void Log(string message) => Console.WriteLine(message);
}

class TaggedLogger : ILogger
{
    public void Log(string message) => Console.WriteLine($"[tag] {message}");

    // 既定の実装を、自分用に置き換えることもできる
    public void Warn(string message) => Log("!! " + message);
}
