// 変数は、宣言したブロック { } の中でだけ使える
int outer = 1;

{
    int inner = 2;
    Console.WriteLine(outer + inner);   // 外側の変数は見える
}

// Console.WriteLine(inner);  // ここでは inner は見えないのでエラーになる
Console.WriteLine(outer);
