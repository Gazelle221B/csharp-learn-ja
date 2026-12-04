// var は右辺から型を決める。型が変わるわけではない
var count = 10;         // int
var name = "はな";      // string
var temperature = 1.5;  // double
count = 12;             // 整数なので、同じ変数に入れ直せる
Console.WriteLine(count);
Console.WriteLine(name);
Console.WriteLine(temperature);

// const は書き換えられない値。税率のような「決まった値」に使う
const double Pi = 3.14;
Console.WriteLine(Pi);
