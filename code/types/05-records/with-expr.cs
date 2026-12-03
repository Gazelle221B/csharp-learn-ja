// with 式: 一部だけ変えた「新しいコピー」を作る。元は変わらない。
var original = new Book("入門 C#", "山田", 2800);
var sale = original with { Price = 2000 };
var renamed = original with { Title = "入門 C# 第2版", Price = 3000 };

Console.WriteLine(original);
Console.WriteLine(sale);
Console.WriteLine(renamed);
Console.WriteLine($"original == sale: {original == sale}");

// 分解もできる(位置指定の record は Deconstruct が自動生成される)。
var (title, author, price) = original;
Console.WriteLine($"{title} / {author} / {price}");

// 値で比較できるので、重複の判定や Contains にも使える。
List<Book> shelf = [original, sale];
Console.WriteLine($"棚にある: {shelf.Contains(new Book("入門 C#", "山田", 2000))}");

record Book(string Title, string Author, int Price);
