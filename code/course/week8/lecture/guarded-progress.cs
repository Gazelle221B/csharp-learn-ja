ReadingCard card = new ReadingCard();
card.Read(12);
card.Read(-3);
Console.WriteLine($"{card.ReadPages}ページ");

class ReadingCard
{
    public int ReadPages { get; private set; }

    public void Read(int pages)
    {
        if (pages <= 0)
        {
            return;
        }
        ReadPages += pages;
    }
}
