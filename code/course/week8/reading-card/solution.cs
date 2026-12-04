string title = (Console.ReadLine() ?? "").Trim();
string? totalText = Console.ReadLine();
string? readText = Console.ReadLine();
if (title.Length == 0 || !int.TryParse(totalText, out int total)
    || total < 1 || total > 2000 || !int.TryParse(readText, out int read)
    || read < 0 || read > total)
{
    Console.WriteLine("入力エラー");
    return;
}
ReadingCard card = new ReadingCard(title, total, read);
Console.WriteLine($"{card.Title} 残り{card.Remaining}ページ");

class ReadingCard
{
    public string Title { get; }
    public int TotalPages { get; }
    public int ReadPages { get; }
    public int Remaining => TotalPages - ReadPages;

    public ReadingCard(string title, int totalPages, int readPages)
    {
        Title = title;
        TotalPages = totalPages;
        ReadPages = readPages;
    }
}
