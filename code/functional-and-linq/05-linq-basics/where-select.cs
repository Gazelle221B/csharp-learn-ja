int[] numbers = [5, 12, 8, 21, 3, 16];

// Where: 条件に合う要素だけを残す
var big = numbers.Where(n => n >= 10);
Console.WriteLine(string.Join(",", big));

// Select: 1 つずつ変換する
var doubled = numbers.Select(n => n * 2);
Console.WriteLine(string.Join(",", doubled));

// つなげて書ける。左から順に処理される
var result = numbers
    .Where(n => n % 2 == 0)
    .Select(n => $"<{n}>");
Console.WriteLine(string.Join(" ", result));

// オブジェクトの一部だけを取り出す
Product[] products = [new("ペン", 120), new("ノート", 250), new("消しゴム", 80)];
var names = products.Select(p => p.Name);
Console.WriteLine(string.Join("/", names));

record Product(string Name, int Price);
