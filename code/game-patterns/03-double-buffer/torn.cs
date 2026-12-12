// 1 枚の画面(5 行の文字)に、左向きの矢印を右向きに描き直します。
// 描く係は 1 行ずつ書き換えます。見る係は、2 行書いたところで画面を読んでしまいます。
string[] screen = { "..#....", ".##....", "#######", ".##....", "..#...." };
string[] right = { "....#..", "....##.", "#######", "....##.", "....#.." };

for (int row = 0; row < screen.Length; row++)
{
    screen[row] = right[row];
    if (row == 1)
    {
        Console.WriteLine("描いている途中に見えた画面:");
        foreach (string line in screen) Console.WriteLine(line);
    }
}
