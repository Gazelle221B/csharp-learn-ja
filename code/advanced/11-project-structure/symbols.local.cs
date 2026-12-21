// net9.0 以上を選んだときだけ、NET9_0_OR_GREATER という記号がある
#if NET9_0_OR_GREATER
Lock gate = new();
Console.WriteLine("Lock 型で鍵を作る");
#else
object gate = new();
Console.WriteLine("object で鍵を作る");
#endif

lock (gate)
{
    Console.WriteLine("鍵の中で数える");
}
