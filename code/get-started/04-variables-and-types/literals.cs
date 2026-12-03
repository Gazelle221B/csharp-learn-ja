// リテラル: ソースコードに直接書く値
int million = 1_000_000;     // 桁区切りの _ は無視される
int hex = 0xFF;              // 16 進数
int bin = 0b1010;            // 2 進数
long l = 10L;                // long の接尾辞 L
float f = 1.5f;              // float の接尾辞 f
decimal d = 0.1m;            // decimal の接尾辞 m

Console.WriteLine(million);
Console.WriteLine(hex);
Console.WriteLine(bin);
Console.WriteLine(l);
Console.WriteLine(f);
Console.WriteLine(d);
Console.WriteLine(7 / 2);    // 整数どうしの割り算は整数
Console.WriteLine(7.0 / 2);  // 小数が混ざると小数
