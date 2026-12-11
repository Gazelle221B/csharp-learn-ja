// 引数が 1 つ以上あれば成功(0)、無ければ失敗(1)で終わります。
// トップレベルのプログラムでは、return した数が終了コードになります。
if (args.Length == 0)
{
    Console.WriteLine("名前を 1 つ渡してください");
    return 1;
}
Console.WriteLine("こんにちは、" + args[0]);
return 0;
