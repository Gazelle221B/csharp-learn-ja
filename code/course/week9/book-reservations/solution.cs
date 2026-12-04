string category = Console.ReadLine() ?? "";
string limitText = Console.ReadLine() ?? "";

if ((category != "地図" && category != "絵本" && category != "工作")
    || !int.TryParse(limitText, out int limit) || limit < 0 || limit > 5)
{
    Console.WriteLine("入力エラー");
    return;
}

Console.WriteLine("準備中");
Book[] books = await ReadBooksAsync();
Book[] selected = books
    .Where(book => book.Category == category && book.State == LoanState.Shelf)
    .Take(limit)
    .ToArray();

Console.WriteLine($"取り置き: {selected.Length}冊");
foreach (Book book in selected)
{
    Console.WriteLine(book.Title);
}

static async Task<Book[]> ReadBooksAsync()
{
    // 自分のブラウザだけで試せるように、一覧はコード内に用意します。
    await Task.Delay(10);
    return new Book[]
    {
        new Book("地図", "川べの散歩", LoanState.Shelf),
        new Book("絵本", "星のパン屋", LoanState.Shelf),
        new Book("工作", "紙のこま", LoanState.Shelf),
        new Book("地図", "町の坂道", LoanState.Loaned),
        new Book("絵本", "雲の配達", LoanState.Shelf),
        new Book("工作", "小さな風車", LoanState.Loaned),
        new Book("地図", "橋めぐり", LoanState.Shelf)
    };
}

enum LoanState { Shelf, Loaned }
record Book(string Category, string Title, LoanState State);
