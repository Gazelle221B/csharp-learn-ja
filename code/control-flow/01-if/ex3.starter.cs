// TODO 1: year がうるう年かどうかを表す条件式に、true を置き換える
//   ・4 で割り切れる年はうるう年
//   ・ただし 100 で割り切れる年はうるう年ではない
//   ・ただし 400 で割り切れる年はうるう年
int year = 1900;
bool isLeap = true;
Console.WriteLine($"{year} 年は{(isLeap ? "うるう年です" : "うるう年ではありません")}");

// TODO 2: 下の 3 つの true も、同じ条件式に置き換える(そのまま写せる)
year = 2000;
isLeap = true;
Console.WriteLine($"{year} 年は{(isLeap ? "うるう年です" : "うるう年ではありません")}");

year = 2024;
isLeap = true;
Console.WriteLine($"{year} 年は{(isLeap ? "うるう年です" : "うるう年ではありません")}");

year = 2023;
isLeap = true;
Console.WriteLine($"{year} 年は{(isLeap ? "うるう年です" : "うるう年ではありません")}");
