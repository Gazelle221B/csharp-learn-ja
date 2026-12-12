// 「1 周にかかった時間 × 速さ」だけ進める方法です。速さは 1 秒に 1 マス。
// 速い機械は 0.1 秒の周を 10 回、遅い機械は 0.5 秒の周を 2 回まわして、どちらも 1 秒分進めます。
double fast = 0;
for (int i = 0; i < 10; i++) fast += 0.1 * 1.0;

double slow = 0;
for (int i = 0; i < 2; i++) slow += 0.5 * 1.0;

Console.WriteLine($"速い機械: {fast}");
Console.WriteLine($"遅い機械: {slow}");
Console.WriteLine($"同じ位置か: {fast == slow}");
