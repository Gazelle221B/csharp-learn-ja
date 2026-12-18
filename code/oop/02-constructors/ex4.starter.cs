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
        // TODO: 左辺が、作っている本のフィールドを指すように直す
        title = title;
        pages = pages;
    }

    public void Show()
    {
        Console.WriteLine($"{title} / {pages} ページ");
    }
}
