List<Book> books =
[
    new("図鑑", 3200),
    new("辞書", 2800),
    new("絵本", 1200),
    new("画集", 4000),
];
List<Meal> meals = [new("カレー", 700), new("うどん", 450), new("そば", 450)];
List<Meal> one = [new("おにぎり", 130)];
List<Book> shelf = [new("小説", 1500), new("雑誌", 800), new("漫画", 500)];    // 最後がいちばん安い
List<Meal> snacks = [new("あめ", 100), new("ケーキ", 300), new("プリン", 200)];   // 先頭がいちばん安い
List<Book> notes = [new("手帳", 200), new("日記", 300), new("付箋", 100)];    // 高いものの後ろに、いちばん安いもの

// 確かめる側(書き換えない)。戻り値は Book や Meal のままなので、Title や Menu も読める
Console.WriteLine(Cheapest(books).Title);
Console.WriteLine(Cheapest(meals).Menu);
Console.WriteLine(Cheapest(one).Menu);
Console.WriteLine(Cheapest(shelf).Title);
Console.WriteLine(Cheapest(snacks).Menu);
Console.WriteLine(Cheapest(notes).Title);

// いちばん安いものを返す。同じ値段なら、先にあるほうを返す
T Cheapest<T>(List<T> items) where T : IPriced
{
    T best = items[0];
    foreach (T item in items)
    {
        if (item.Price < best.Price)
        {
            best = item;
        }
    }
    return best;
}

interface IPriced
{
    int Price { get; }
}

class Book(string title, int price) : IPriced
{
    public string Title => title;
    public int Price => price;
}

class Meal(string menu, int price) : IPriced
{
    public string Menu => menu;
    public int Price => price;
}
