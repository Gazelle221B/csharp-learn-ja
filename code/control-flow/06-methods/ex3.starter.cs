Console.WriteLine(Power(2, 10));
Console.WriteLine(Power(5, 3));
Console.WriteLine(Power(7, 0));

// TODO: base を exponent 回かけた値を返す再帰メソッド Power を定義する
//   Power(b, 0) は 1。Power(b, n) は b * Power(b, n - 1)
//   ループや Math.Pow は使わない
long Power(long b, int exponent)
{
    return 0;
}
