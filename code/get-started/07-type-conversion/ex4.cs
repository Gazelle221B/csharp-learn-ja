double weight = 62.8;
double weight2 = 61.2;
// 切り捨ては、小数部の大きさに関係なく整数部分が残る
int cut = (int)weight;
int cut2 = (int)weight2;
// 丸めは近いほうへ動く。62.8 は上がり、61.2 は下がる
int rounded = (int)Math.Round(weight);
int rounded2 = (int)Math.Round(weight2);
Console.WriteLine($"切り捨て: {cut} と {cut2}");
Console.WriteLine($"近い整数: {rounded} と {rounded2}");
Console.WriteLine($"元の値: {weight} と {weight2}");
