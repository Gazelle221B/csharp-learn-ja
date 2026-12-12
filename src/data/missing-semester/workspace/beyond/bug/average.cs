// 小テストの点数の平均を、整数に丸めて出します。
// 「2 点と 3 点の平均を丸めると 3 になるはずが、2 になる」と知らせが来たプログラムです。
string[] names = ["あおい", "けん"];
int[] scores = [2, 3];
int sum = 0;
for (int i = 0; i < scores.Length; i++)
{
    Console.WriteLine($"{names[i]}: {scores[i]} 点");
    sum += scores[i];
}
Console.WriteLine($"合計 {sum} 点、{scores.Length} 人");
double average = (double)sum / scores.Length;
Console.WriteLine($"平均(丸めた後): {Math.Round(average)} 点");
