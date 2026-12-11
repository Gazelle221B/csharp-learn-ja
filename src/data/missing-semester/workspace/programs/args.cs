// シェルから渡された引数を、届いた順に番号を付けて出します。
// args はトップレベルのプログラムで使える、引数の配列です。
Console.WriteLine("引数の数: " + args.Length);
for (int i = 0; i < args.Length; i++)
{
    Console.WriteLine(i + ": " + args[i]);
}
