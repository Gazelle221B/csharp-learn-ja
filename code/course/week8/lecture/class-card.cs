ReadingCard first = new ReadingCard();
first.Title = "雨の日の図鑑";
first.ReadPages = 12;
ReadingCard second = new ReadingCard();
second.Title = "町の坂道";
Console.WriteLine($"{first.Title} {first.ReadPages}ページ");
Console.WriteLine($"{second.Title} {second.ReadPages}ページ");

class ReadingCard
{
    public string Title { get; set; } = "";
    public int ReadPages { get; set; }
}
