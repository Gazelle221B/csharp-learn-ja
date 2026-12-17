int red = 30;
int blue = 9;

// TODO: switch 式と when で、札の番号から結果を選ぶ
//   3 でも 5 でも割り切れる: 大当たり
//   3 で割り切れる: 当たり / それ以外: はずれ
string redMark = "";
string blueMark = "";

Console.WriteLine($"赤い札 {red}: {redMark}");
Console.WriteLine($"青い札 {blue}: {blueMark}");
