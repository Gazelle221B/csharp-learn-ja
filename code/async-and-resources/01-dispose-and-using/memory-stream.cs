// 標準ライブラリにも IDisposable は多い。Dispose 後は使えなくなる
var bytes = new byte[] { 1, 2, 3, 4 };

var stream = new MemoryStream();
using (stream)
{
    stream.Write(bytes);
    Console.WriteLine($"書き込み後: Length={stream.Length}, CanWrite={stream.CanWrite}");
}

Console.WriteLine($"破棄後: CanWrite={stream.CanWrite}");

try
{
    stream.Write(bytes);
}
catch (ObjectDisposedException ex)
{
    Console.WriteLine($"破棄済みの操作: {ex.GetType().Name}");
}

// StringWriter も同じ。using 宣言で十分なことが多い
using var writer = new StringWriter();
writer.Write("a,");
writer.Write("b,");
writer.Write("c");
Console.WriteLine(writer.ToString());
