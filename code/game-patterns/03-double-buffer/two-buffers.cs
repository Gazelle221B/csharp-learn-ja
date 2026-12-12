// 見せる画面(front)と書く画面(back)の 2 枚を用意します。
// 描く係は back にだけ書き、描き終わったら 2 枚を入れ替えます。
string[] front = { "..#....", ".##....", "#######", ".##....", "..#...." };
string[] back = new string[front.Length];
string[] right = { "....#..", "....##.", "#######", "....##.", "....#.." };

for (int row = 0; row < back.Length; row++)
{
    back[row] = right[row];
    if (row == 1) Show("描いている途中に見えた画面:", front);
}
(front, back) = (back, front); // 入れ替える。中身は写さず、どちらを見せるかだけを変える
Show("入れ替えた後に見えた画面:", front);

static void Show(string title, string[] screen)
{
    Console.WriteLine(title);
    foreach (string line in screen) Console.WriteLine(line);
}
