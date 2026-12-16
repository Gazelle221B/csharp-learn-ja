double weight = 62.8;
double weight2 = 61.2;
// TODO: 4 つの 0 を、weight か weight2 を使った式に書き換える
int cut = 0;        // weight の小数部を切り捨てた整数
int cut2 = 0;       // weight2 の小数部を切り捨てた整数
int rounded = 0;    // weight にいちばん近い整数
int rounded2 = 0;   // weight2 にいちばん近い整数
Console.WriteLine($"切り捨て: {cut} と {cut2}");
Console.WriteLine($"近い整数: {rounded} と {rounded2}");
Console.WriteLine($"元の値: {weight} と {weight2}");
