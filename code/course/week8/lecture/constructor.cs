ReadingCard card = new ReadingCard("小さな森の散歩", 80);
card.Read(25);
Console.WriteLine($"{card.Title} 残り{card.Remaining}ページ");
card.Read(100);
Console.WriteLine($"{card.Title} 残り{card.Remaining}ページ");

class ReadingCard
{
    public string Title { get; }
    public int TotalPages { get; }
    public int ReadPages { get; private set; }
    public int Remaining => TotalPages - ReadPages;

    public ReadingCard(string title, int totalPages)
    {
        Title = title;
        TotalPages = totalPages;
    }

    public void Read(int pages)
    {
        if (pages > 0)
        {
            ReadPages = Math.Min(TotalPages, ReadPages + pages);
        }
    }
}
