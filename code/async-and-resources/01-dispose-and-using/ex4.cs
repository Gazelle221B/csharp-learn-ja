var shelf = new Shelf(2);

// 確かめる側(書き換えない)。入れ子の using と、途中で起きる例外で確かめる
using (var a = new Loan(shelf, "図鑑"))
{
    shelf.Show();
    using (var b = new Loan(shelf, "辞書"))
    {
        shelf.Show();
    }
    shelf.Show();
}
shelf.Show();

try
{
    using (var c = new Loan(shelf, "絵本"))
    {
        shelf.Show();
        throw new InvalidOperationException("ページが破れていた");
    }
}
catch (InvalidOperationException e)
{
    Console.WriteLine(e.Message);
}
shelf.Show();

class Shelf(int count)
{
    public int Count { get; set; } = count;

    public void Show() => Console.WriteLine($"棚: {Count} 冊");
}

class Loan : IDisposable
{
    private readonly Shelf _shelf;
    private readonly string _title;

    public Loan(Shelf shelf, string title)
    {
        _shelf = shelf;
        _title = title;
        _shelf.Count--;
        Console.WriteLine($"{_title} を借りる");
    }

    public void Dispose()
    {
        _shelf.Count++;
        Console.WriteLine($"{_title} を返す");
    }
}
