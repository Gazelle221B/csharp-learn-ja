// 算術演算子: + - * / %
Console.WriteLine(7 + 3);
Console.WriteLine(7 - 3);
Console.WriteLine(7 * 3);
Console.WriteLine(7 / 3);      // 整数どうしの割り算は小数部が切り捨てられる
Console.WriteLine(7 % 3);      // 剰余: 割った余り
Console.WriteLine(7.0 / 3);    // どちらかが小数なら小数の割り算
Console.WriteLine(-7 / 2);     // 0 の方向に切り捨て
Console.WriteLine(-7 % 2);     // 余りの符号は左辺と同じ

// 剰余の使い道: 偶数・奇数の判定、時間の繰り上げ
int total = 135;               // 分
Console.WriteLine($"{total / 60} 時間 {total % 60} 分");
