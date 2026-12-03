// var は右辺から型を決める。型が変わるわけではない
var n = 10;           // int
var s = "hello";      // string
var x = 2.5;          // double
Console.WriteLine(n.GetType().Name);
Console.WriteLine(s.GetType().Name);
Console.WriteLine(x.GetType().Name);

// const は書き換えられない値。税率のような「決まった値」に使う
const double TaxRate = 0.1;
double price = 1000;
Console.WriteLine(price * (1 + TaxRate));
