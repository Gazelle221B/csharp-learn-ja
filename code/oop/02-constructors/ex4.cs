Book novel = new Book("夜の図書館", 240);
Book comic = new Book("ねこ日和", 96);
novel.Show();
comic.Show();

class Book
{
    public string title = "";
    public int pages;

    public Book(string title, int pages)
    {
        this.title = title;
        this.pages = pages;
    }

    public void Show()
    {
        Console.WriteLine($"{title} / {pages} ページ");
    }
}
