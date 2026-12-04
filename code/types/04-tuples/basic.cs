// タプルは「小さな値のセット」をその場で作って持ち運ぶ仕組み。
(string, int) book = ("C# 入門", 2800);
Console.WriteLine($"{book.Item1} / {book.Item2}");

// 要素に名前を付けると読みやすい。
(string Title, int Price) item = ("基礎ノート", 500);
Console.WriteLine($"{item.Title} は {item.Price} 円");

// 右辺の変数名から、要素名が自動で決まる(推論)。
string title = "ペン";
int price = 120;
var pen = (title, price);
Console.WriteLine($"{pen.title}: {pen.price}");

// タプルは値型。代入するとコピーされる。
var a = (X: 1, Y: 2);
var b = a;
b.X = 99;
Console.WriteLine($"a={a}, b={b}");

// == は要素ごとの比較(名前は無関係)。
(int, int) p = (1, 2);
(int First, int Second) q = (1, 2);
Console.WriteLine($"p == q: {p == q}");
