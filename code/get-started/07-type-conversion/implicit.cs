// 暗黙の変換: 情報を失わないときは、自動で変換される
int i = 100;
long l = i;           // int → long
double d = i;         // int → double
Console.WriteLine($"{l} {d}");

// 計算では、小さいほうの型が大きいほうに合わせられる
Console.WriteLine(5 / 2);      // int / int = int
Console.WriteLine(5 / 2.0);    // int / double = double
Console.WriteLine(5 / 2 * 1.0);   // 先に 5 / 2 が整数で計算される

// 明示的な変換(キャスト): 情報が欠けうるときは自分で書く
double pi = 3.99;
int truncated = (int)pi;       // 小数部は切り捨て(四捨五入ではない)
Console.WriteLine(truncated);
Console.WriteLine((int)Math.Round(pi));
Console.WriteLine((double)7 / 2);   // キャストは / より先に効く
