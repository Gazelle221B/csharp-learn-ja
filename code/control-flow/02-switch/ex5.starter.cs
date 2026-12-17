int number = 30;

// TODO 1: switch 式と when で、札の番号から結果を選ぶ
//   3 でも 5 でも割り切れる: 大当たり
//   3 で割り切れる: 当たり / それ以外: はずれ
string mark = "";

Console.WriteLine($"札 {number}: {mark}");

number = 9;
mark = ""; // TODO 2: 同じ switch 式を写す
Console.WriteLine($"札 {number}: {mark}");

number = 10;
mark = ""; // TODO 3: 同じ switch 式を写す
Console.WriteLine($"札 {number}: {mark}");

number = 7;
mark = ""; // TODO 4: 同じ switch 式を写す
Console.WriteLine($"札 {number}: {mark}");
