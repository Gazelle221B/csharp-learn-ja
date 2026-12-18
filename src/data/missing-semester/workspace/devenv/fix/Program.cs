// 1 行読んで、その文字数を出します。行が無いときは、長さを調べる前に知らせて終わります。
string? line = Console.ReadLine();
if (line == null)
{
    Console.WriteLine("入力がありません");
    return;
}
Console.WriteLine(line.Length);
