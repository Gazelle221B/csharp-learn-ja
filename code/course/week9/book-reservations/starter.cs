string category = Console.ReadLine() ?? "";
string limitText = Console.ReadLine() ?? "";

// TODO: 分類と冊数を確認し、正しくない場合は入力エラーと表示してください。
// TODO: 準備中と表示し、ReadBooksAsync を await で呼んでください。
// TODO: 棚にある同じ分類の本を、希望冊数まで登録順に選んで表示してください。
Book[] books = await ReadBooksAsync();

static async Task<Book[]> ReadBooksAsync()
{
    // 自分のブラウザだけで試せるように、一覧はコード内に用意します。
    await Task.Delay(10);
    return new[]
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
