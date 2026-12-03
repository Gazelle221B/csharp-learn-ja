Book[] books =
[
    new("入門 C#", "技術", 2400), new("料理の基本", "実用", 1600),
    new("LINQ 実践", "技術", 3200), new("旅の写真集", "趣味", 2800),
    new("設計の考え方", "技術", 2900),
];

// クエリ式: SQL に似た書き方。メソッド構文と同じ結果になる
var q1 =
    from b in books
    where b.Category == "技術" && b.Price < 3000
    orderby b.Price descending
    select b.Title;
Console.WriteLine(string.Join(", ", q1));

// 同じ内容をメソッド構文で書くと
var q2 = books
    .Where(b => b.Category == "技術" && b.Price < 3000)
    .OrderByDescending(b => b.Price)
    .Select(b => b.Title);
Console.WriteLine(string.Join(", ", q2));

// group ... by や let(途中の計算結果に名前を付ける)も使える
var q3 =
    from b in books
    group b by b.Category into g
    let total = g.Sum(b => b.Price)
    orderby total descending
    select $"{g.Key}: {total}";
foreach (var line in q3) Console.WriteLine(line);

record Book(string Title, string Category, int Price);
