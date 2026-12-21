using System.Linq.Expressions;
using System.Reflection;

// 確かめる側。書き換えない
Fruit[] fruits = [new("柿", 120, 3), new("桃", 300, 0)];
Ticket[] tickets = [new(12, 3000000001), new(7, 3000000002)];
Show("Price", fruits);
Show("Stock", fruits);
Show("Name", fruits);
Show("price", fruits);
Show("Code", fruits);
Show("Prise", fruits);
Show("Pri", fruits);
Show("rice", fruits);
Show("", fruits);
Show(null, fruits);
Show("Seat", tickets);
Show("Number", tickets);

void Show<T>(string? name, T[] items)
{
    string label = name is null ? "null" : name == "" ? "空の名前" : name;
    Expression<Func<T, int>>? tree = MakeReader<T>(name);
    if (tree is null)
    {
        Console.WriteLine($"{label}: なし");
        return;
    }
    Func<T, int> read = tree.Compile();
    Console.WriteLine($"{label}: {tree}");
    Console.WriteLine("  " + string.Join(",", items.Select(read)));
}


Expression<Func<T, int>>? MakeReader<T>(string? name)
{
    // TODO: name と同じ名前の int のプロパティを見つける。なければ null を返す
    // TODO: x => x.名前 の式ツリーを組み立てて返す
    return null;
}

// 書き換えない
record Fruit(string Name, int Price, int Stock)
{
    public int Code = 7;   // フィールド。プロパティではない
}

record Ticket(int Seat, long Number);
