// TODO: 文形式のラムダ式に書き換える。
//       3000 円以上は 0 円、1000 円以上は 300 円、それより安いと 500 円
Func<int, int> shipping = total => 500;

// 確かめる側(書き換えない)。境目の値と、その 1 円前で確かめる
int[] totals = [999, 1000, 2999, 3000, 8000];
foreach (int total in totals)
{
    Console.WriteLine($"{total} 円: 送料 {shipping(total)} 円");
}
