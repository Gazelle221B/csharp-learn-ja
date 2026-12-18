var shelf = new Shelf(2);

// 確かめる側(書き換えない)。入れ子の using と、先に自分で返す場合と、途中で起きる例外で確かめる
using (var a = new Loan(shelf, "図鑑"))
{
    shelf.Show();
    using (var b = new Loan(shelf, "辞書"))
    {
        shelf.Show();
    }
    shelf.Show();
    a.Dispose();    // 先に自分で返す。using を抜けるときに、もう一度返してはいけない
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
        // TODO: 借りた本を棚に返す。「図鑑 を返す」のように表示し、棚の数を 1 増やす。
        //       もう返した本なら、何もしない(返したかを覚える bool のフィールドを足す)
    }
}
