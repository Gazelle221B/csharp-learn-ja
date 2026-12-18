Func<int, int> shipping = total =>
{
    if (total >= 3000) return 0;
    if (total >= 1000) return 300;
    return 500;
};

// 確かめる側(書き換えない)。境目の値と、その 1 円前で確かめる
int[] totals = [999, 1000, 2999, 3000, 8000];
foreach (int total in totals)
{
    Console.WriteLine($"{total} 円: 送料 {shipping(total)} 円");
}
