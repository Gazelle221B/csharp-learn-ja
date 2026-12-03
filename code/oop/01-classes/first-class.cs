// 本の情報を 1 つにまとめる Book クラスを使う
Book book = new Book();
book.Title = "C# 入門";
book.Pages = 320;

Console.WriteLine(book.Title);
book.PrintInfo();

// 型の定義はトップレベルステートメントのあとに置く
class Book
{
    public string Title = "";
    public int Pages;

    public void PrintInfo()
    {
        Console.WriteLine($"「{Title}」は {Pages} ページです");
    }
}
