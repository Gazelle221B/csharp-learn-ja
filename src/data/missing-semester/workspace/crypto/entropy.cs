// パスワードの作り方ごとに、当てにくさ(エントロピー、単位はビット)を計算します。
// 相手は作り方を知っていても、どれを選んだかは知らない、という前提です。
string[] names = { "英小文字 8 文字", "英数字(大文字も)8 文字", "2048 語から 4 語", "10 万語から 4 語" };
double[] choices = { 26, 62, 2048, 100000 }; // 1 回に選べる数
int[] counts = { 8, 8, 4, 4 };              // 何回選ぶか

for (int i = 0; i < names.Length; i++)
{
    double bits = counts[i] * Math.Log2(choices[i]);
    // 1 秒に 1 万回試す相手は、平均で全体の半分を試したところで当てる
    double years = Math.Pow(2, bits - 1) / 10000 / 60 / 60 / 24 / 365;
    Console.WriteLine($"{names[i]}: {bits:F1} ビット / 平均 {years:N1} 年");
}
