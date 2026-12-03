// 自作クラスで IDisposable を実装する基本形(sealed なので派生は考えない)
var counter = new Counter();
counter.Increment();
counter.Increment();
Console.WriteLine($"値: {counter.Value}");

counter.Dispose();
counter.Dispose(); // 2 回目は何も起きない(Dispose は何度呼んでも安全に)

try
{
    counter.Increment();
}
catch (ObjectDisposedException ex)
{
    Console.WriteLine($"破棄後は使えない: {ex.ObjectName}");
}

sealed class Counter : IDisposable
{
    private bool _disposed;
    private int _value;

    public int Value
    {
        get
        {
            ObjectDisposedException.ThrowIf(_disposed, this);
            return _value;
        }
    }

    public void Increment()
    {
        ObjectDisposedException.ThrowIf(_disposed, this);
        _value++;
    }

    public void Dispose()
    {
        if (_disposed) return; // 二重解放を避けるため
        _disposed = true;
        Console.WriteLine("Counter を片付けた");
    }
}
