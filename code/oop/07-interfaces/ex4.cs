// 確かめる側(書き換えない)。本も食事も IPriced として Total に渡す
List<IPriced> monday = [new Book("図鑑", 1800), new Meal("カレー", 700, 2)];
List<IPriced> tuesday = [new Meal("パン", 150, 3)];
List<IPriced> wednesday = [];
List<IPriced> thursday = [new Book("絵本", 900), new Meal("うどん", 400, 1), new Book("地図", 1200)];

Console.WriteLine($"月曜: {Total(monday)} 円");
Console.WriteLine($"火曜: {Total(tuesday)} 円");
Console.WriteLine($"水曜: {Total(wednesday)} 円");
Console.WriteLine($"木曜: {Total(thursday)} 円");

int Total(List<IPriced> items)
{
    int sum = 0;
    foreach (IPriced item in items)
    {
        sum += item.Price;
    }
    return sum;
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

// unit は 1 皿の値段、count は皿の数
class Meal(string menu, int unit, int count) : IPriced
{
    public string Menu => menu;
    public int Price => unit * count;
}
