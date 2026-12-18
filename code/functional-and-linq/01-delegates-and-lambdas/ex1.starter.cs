// TODO: 「受け取った数を 3 倍にする」ラムダ式を triple に入れる
Func<int, int> triple = x => x;

// 確かめる側(書き換えない)。0 とマイナスの数でも確かめる
Console.WriteLine(triple(1));
Console.WriteLine(triple(2));
Console.WriteLine(triple(7));
Console.WriteLine(triple(0));
Console.WriteLine(triple(-4));
