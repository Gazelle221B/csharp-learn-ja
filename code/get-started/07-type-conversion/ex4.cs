double weight = 62.8;
double weight2 = 62.2;
// 切り捨ては、小数部の大きさに関係なく 62 になる
int cut = (int)weight;
int cut2 = (int)weight2;
// 丸めは、近いほうの整数になるので結果が分かれる
int rounded = (int)Math.Round(weight);
int rounded2 = (int)Math.Round(weight2);
Console.WriteLine($"切り捨て: {cut} と {cut2}");
Console.WriteLine($"近い整数: {rounded} と {rounded2}");
Console.WriteLine($"元の値: {weight} と {weight2}");
