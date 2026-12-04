int max = int.MaxValue;
Console.WriteLine(max);

// 範囲を調べないので、最大値の次は最小値に戻る
int wrapped = unchecked(max + 1);
Console.WriteLine(wrapped);

// 最大値の 1 つ手前からなら、1 を足しても範囲に収まる
int nearMax = max - 1;
Console.WriteLine(checked(nearMax + 1));

// キャストでも同じ: 大きな値を小さい型に入れると欠ける
long big = 300;
byte small = unchecked((byte)big);
Console.WriteLine(small);
