int signal = 0;

// TODO 1: switch 式で、信号の番号を文字列にする
//   0: 赤 / 1: 黄 / 2: 青 / それ以外: 故障
string meaning = "";

Console.WriteLine($"信号 {signal}: {meaning}");

signal = 1;
meaning = ""; // TODO 2: 同じ switch 式を写す
Console.WriteLine($"信号 {signal}: {meaning}");

signal = 2;
meaning = ""; // TODO 3: 同じ switch 式を写す
Console.WriteLine($"信号 {signal}: {meaning}");

signal = 5;
meaning = ""; // TODO 4: 同じ switch 式を写す
Console.WriteLine($"信号 {signal}: {meaning}");
