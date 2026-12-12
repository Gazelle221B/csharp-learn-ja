// 電飾の列です。決まりは「両隣のうち、どちらか一方だけが点いていたら点く」。
// 全員が同時に、1 つ前の様子を見て決めます。列の外は消えているものとします。
// これを 1 つの配列のまま、左から順に書き換えてみます。
bool[] lamps = { false, false, false, false, true, false, false, false, false };
Console.WriteLine("はじめ  " + Draw(lamps));

for (int i = 0; i < lamps.Length; i++)
{
    bool left = i > 0 && lamps[i - 1];               // ← もう書き換えた後の値を読んでしまう
    bool right = i < lamps.Length - 1 && lamps[i + 1];
    lamps[i] = left != right;                        // どちらか一方だけ点いていたら点く
}
Console.WriteLine("1 歩目  " + Draw(lamps));
Console.WriteLine("正しくは ...*.*...");

static string Draw(bool[] lamps)
{
    string line = "";
    foreach (bool on in lamps) line += on ? "*" : ".";
    return line;
}
