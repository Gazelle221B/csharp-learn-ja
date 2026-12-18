// 確かめる側(書き換えない)。2 つの品物を、同じメソッドで見張る。
// りんごは、知らせを受けた時点の Count も読んで、もう新しい数になっているかを確かめる
var apple = new Stock("りんご");
var orange = new Stock("みかん");
apple.Changed += Print;
orange.Changed += Print;
apple.Changed += (sender, e) => Console.WriteLine($"  りんごの Count: {apple.Count} 個");

apple.Set(5);
apple.Set(5);       // 変わらないので、知らせない
orange.Set(3);
apple.Set(2);
orange.Set(3);      // 変わらないので、知らせない
orange.Set(0);

void Print(object? sender, StockChangedEventArgs e)
{
    Console.WriteLine($"{e.Item}: {e.Old} 個 -> {e.New} 個");
}

class StockChangedEventArgs(string item, int old, int next) : EventArgs
{
    public string Item { get; } = item;
    public int Old { get; } = old;
    public int New { get; } = next;
}

class Stock(string item)
{
    private int _count;

    public int Count => _count;

    public event EventHandler<StockChangedEventArgs>? Changed;

    public void Set(int count)
    {
        if (count == _count) return;
        int old = _count;
        _count = count;
        OnChanged(new StockChangedEventArgs(item, old, count));
    }

    private void OnChanged(StockChangedEventArgs e)
    {
        Changed?.Invoke(this, e);
    }
}
