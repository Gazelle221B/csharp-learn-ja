// 文字列補間: 先頭に $ を付けると、{ } の中に式を書ける
string item = "ノート";
int qty = 3;
double price = 128.5;

Console.WriteLine($"{item}を{qty}冊買いました");
Console.WriteLine($"合計: {qty * price}");

// 書式指定: { 式 : 書式 }
Console.WriteLine($"小数 2 桁: {price:F2}");
Console.WriteLine($"桁区切り: {1234567:N0}");
Console.WriteLine($"ゼロ埋め: {qty:D3}");
Console.WriteLine($"割合: {0.256:P1}");

// 幅をそろえる: { 式 , 幅 }(正は右寄せ、負は左寄せ)
Console.WriteLine($"[{item,6}]");
Console.WriteLine($"[{qty,-6}]");
